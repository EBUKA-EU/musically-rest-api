// TESTING SCRIPT...DO NOT MODIFY IN ANY WAY!

import fs from 'fs';
import { fileURLToPath } from 'url';
import { resolve, dirname } from 'path';
import request from 'supertest';
import { beforeAll, afterAll, describe, it, expect } from '@jest/globals';

const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Define the path to the app.js file
const appPath = resolve(__dirname, '../../app.js');

// Backup original app.js content to restore later
let originalAppContent = '';

// Function to modify the app.js content
async function modifyApp() {
  // Read the original content of app.js
  originalAppContent = fs.readFileSync(appPath, 'utf8');

  // 1. Find the line containing `express()` and prepend `export` if it starts with `const` or `let`, and doesn't already start with `export`
  const modifiedAppContent = originalAppContent.replace(
    /^(?!export\s+)(const|let\s+.*express\(\);)/gm, // Matches lines starting with `const` or `let` and containing `express()`, but not already exported
    'export $1' // Prepend `export` to the matched line
  );

  // 2. Comment out the entire block where `app.listen` is called
  const finalModifiedAppContent = modifiedAppContent.replace(
    /app\.listen\(([^()]*(?:\((?:[^()]|\([^()]*\))*\)[^()]*)*)\)/gm, // Match app.listen, including the curly brace and all lines inside it
    (match) => {
      // Comment out the entire block
      return `/* ${match} */`;
    }
  );

  // console.log(finalModifiedAppContent);

  // Write the modified content back to app.js (overwriting the original temporarily)
  fs.writeFileSync(appPath, finalModifiedAppContent, 'utf8');

  // Now, import app dynamically after modifications
  const { app } = await import(appPath);

  global.app = app.listen(PORT, () => {
    console.log(`Test server running on port ${PORT}`)
  });
}

beforeAll(async () => {
    // Modify app.js before the tests
    await modifyApp();
});


afterAll((done) => {
    // Close the server after tests are done
    if (global.app) {
      global.app.close(() => {
        console.log('Test server shut down');
        done(); // Ensure Jest knows the test is complete
      });
    } else {
      done(); // In case the server wasn't started, still call done to avoid hanging
    }
});

//GET ALBUM TRACKS
describe('GET /api/albums/:id/tracks - Retrieve all tracks for an album', () => {
    it('should return an array of tracks from the database', async () => {
        const albumId = 207; // 207 should exist in db
        const correctEndpoint = `/api/albums/${albumId}/tracks`;
        let response = await request(app).get(endpoint);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');            
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }

        expect(response.status).toBeGreaterThanOrEqual(200);
        expect(response.status).toBeLessThan(300);
        expect(Array.isArray(response.body)).toBe(true);

        response.body.forEach((track) => {
            expect(typeof track).toBe('object');
            expect(track.TrackId).not.toBeUndefined();
            expect(track.Name).not.toBeUndefined();
            expect(track.Milliseconds).not.toBeUndefined();
        });
    });
});


//GET SINGLE TRACK BY ID
describe('GET /api/tracks/:id - Retrieve a track by id', () => {
    let usingCorrectEndpoint = true;
  
    it('should return a track with needed data fields when a valid ID is provided', async () => {
        const trackId = 345; // Monteverdi: L'Orfeo
        const correctEndpoint = `/api/tracks/${trackId}`;
        let response = await request(app).get(correctEndpoint);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        expect(response.status).toBe(200);
        expect(typeof response.body).toBe('object');
        expect(response.body.TrackId).not.toBeUndefined()
        expect(response.body.Name).not.toBeUndefined()
        expect(response.body.Milliseconds).not.toBeUndefined()
        expect(response.body.MediaTypeId).not.toBeUndefined()
    });

    // Don't run this test until the endpoint is at the correct location
    if(usingCorrectEndpoint){
      it('should return 404 when a track is not found', async () => {
          const trackId = 9999; // Assuming this ID does not exist in the database
          let response = await request(global.app).get(`/api/tracks/${trackId}`);
          expect(response.status).toBe(404);
      });      
    }
});

//DELETE SINGLE TRACK BY ID
describe('DELETE /api/tracks/:id - Delete a track by id', () => {
    const existingTrackIdToDelete = 345; // Monteverdi: L'Orfeo
    const correctEndpoint = `/api/tracks/${existingTrackIdToDelete}`;
    let usingCorrectEndpoint = true;
  
    it('should delete an existing track by id and return the appropriate status', async () => {
        let response = await request(global.app).delete(correctEndpoint);
      
        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
        
        // Assert that the status code is within the 200 range
        expect(response.status).toBeGreaterThanOrEqual(200);
        expect(response.status).toBeLessThan(300);
    });

    if(usingCorrectEndpoint){
        const nonExistentTrackId = 9999;
        it('should return 404 when attempting to delete a track that doesn\'t exist', async () => {
            let response = await request(global.app).delete(`/api/tracks/${nonExistentTrackId}`);
            expect(response.status).toBe(404);
        });
    }
});

//CREATE TRACK
describe('POST /api/tracks - Create a new track', () => {
    it('should create a new track and return success code', async () => {
        const correctEndpoint = '/api/tracks';
      
        const newTrack = {
            Name: 'Test Track',
            AlbumId: 77,
            MediaTypeId: 1,
            Milliseconds: 60000
        };
      
        let response = await request(app)
                              .post(correctEndpoint)
                              .send(newTrack);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app)
                              .post(fallbackEndpoint)
                              .send(newTrack);
        }

        expect([200, 201].includes(response.status)).toBe(true);
        expect(response.body.lastInsertRowid).not.toBeUndefined();
    });
});

//UPDATE TRACK
describe('PATCH /api/tracks/:id - Update a track', () => {
    const trackIdToUpdate = 112; // Long Tall Sally
    const correctEndpoint = `/api/tracks/${trackIdToUpdate}`;
    let usingCorrectEndpoint = true;

    it('should update track with full payload and return success code', async () => {
        const fullTrackDataPayload = {
            Name: 'Updated Track',
            Milliseconds: 12345,
            MediaTypeId: 1,
            AlbumId: 12
        };
      
        let response = await request(app)
            .patch(correctEndpoint)
            .send(fullTrackDataPayload);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app)
                        .patch(fallbackEndpoint)
                        .send(fullTrackDataPayload);
        }

        expect(response.status).toBe(200);
    });

    it('should update a track with partial payload (payload doesn\'t contain all required fields) and return success code', async () => {
        const partialTrackDataPayload = { //doesn't contain all req fields
            Name: 'Updated Track',
            Milliseconds: 12346
        };
      
        let response = await request(app)
            .patch(`/api/tracks/${trackIdToUpdate}`)
            .send(partialTrackDataPayload);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app)
                        .patch(fallbackEndpoint)
                        .send(partialTrackDataPayload);
        }

        expect(response.status).toBe(200);
    });

    it('should show that update was successful by returning updated record', async () => {
        let response = await request(app).get(correctEndpoint);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        expect(response.status).toBe(200);
        expect(response.body.Name).toBe('Updated Track');
        expect([12345, 12346].includes(response.body.Milliseconds)).toBe(true);
    });

    if(usingCorrectEndpoint) {
        //run the additional tests
        it('should return 404 when attempting to update a track that doesn\'t exist', async () => {
            const nonExistentTrackId = 9999;
            let response = await request(global.app)
                .patch(`/api/tracks/${nonExistentTrackId}`)
                .send({fullTrackDataPayload});
    
            expect(response.status).toBe(404);
        });
    }
});

//GET ARTIST ALBUMS
describe('GET /api/artists/:id/albums - Retrieve all albums for an artist', () => {
    const artistId = 90 ; //Iron Maiden
    const correctEndpoint = `/api/artists/${artistId}/albums`;
    
    it('should return a status code between 200 and 299', async () => {
        let response = await request(app).get(correctEndpoint);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        // Assert that the status code is within the 200 range
        expect(response.status).toBeGreaterThanOrEqual(200);
        expect(response.status).toBeLessThan(300);
    });
    
    it('should return an array of albums from the database', async () => {
        let response = await request(app).get(correctEndpoint);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
        
        expect(Array.isArray(response.body)).toBe(true); 

        // Check that the array contains objects with specific properties
        response.body.forEach((album) => {
            expect(typeof album).toBe('object');
            expect(album.AlbumId).not.toBeUndefined()
            expect(album.Title).not.toBeUndefined()
            expect(album.AlbumArt).not.toBeUndefined()
            expect(album.ReleaseYear).not.toBeUndefined()
        });
      });
})

//GET SINGLE ALBUM BY ID
describe('GET /api/albums/:id - Retrieve an album by id', () => {
    const correctEndpoint = `/api/albums/${albumId}`;
    let usingCorrectEndpoint = true;

    it('should return an album with needed data fields when a valid ID is provided', async () => {
        const albumId = 244; // Van Halen
        let response = await request(global.app).get(correctEndpoint);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        expect(response.status).toBe(200);
        expect(typeof response.body).toBe('object');
        expect(response.body.AlbumId).not.toBeUndefined()
        expect(response.body.Title).not.toBeUndefined()
        expect(response.body.ReleaseYear).not.toBeUndefined()
    });

    if(usingCorrectEndpoint) {
        it('should return 404 when a specified album record does not exist', async () => {
            const albumId = 9999; // Assuming this ID does not exist in the database
            let response = await request(global.app).get(correctEndpoint);
            expect(response.status).toBe(404);
        });
    }

});

//DELETE SINGLE ALBUM BY ID
describe('DELETE /api/albums/:id - Delete an album by id', () => {
    let usingCorrectEndpoint = true;
  
    it('should delete an album with existing id and return appropriate status', async () => {
        const albumIdToDelete = 221; // The very best of The Who
        const correctEndpoint = `/api/albums/${albumIdToDelete}`;
      
        let response = await request(global.app).delete(correctEndpoint);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
        
        // Assert that the status code is within the 200 range
        expect(response.status).toBeGreaterThanOrEqual(200);
        expect(response.status).toBeLessThan(300);
    });

    if(usingCorrectEndpoint) {
        // run additional test 
        it('should return 404 when attempting to delete an album that doesn\'t exist', async () => {
            const nonExistentAlbumId = 9999;
            let response = await request(global.app).delete(`/api/albums/${nonExistentAlbumId}`);
            expect(response.status).toBe(404);
        });      
    }
});

//CREATE ALBUM
describe('POST /api/albums - Create a new album', () => {
    it('should create a new album and return success code', async () => {
        const correctEndpoint = '/api/albums';
      
        const newAlbum = {
            Title: 'Test Album',
            ArtistId: 105
        };
      
        let response = await request(app)
            .post(correctEndpoint)
            .send(newAlbum);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app)
            .post(fallbackEndpoint)
            .send(newAlbum);
        }

        expect(response.status).toBe(201);
        expect(response.body.lastInsertRowid).not.toBeUndefined();
    });
});

//UPDATE ALBUM
describe('PATCH /api/albums/:id - Update an album', () => {
    const albumIdToUpdate = 112; // The Number of the Beast
    let usingCorrectEndpoint = true;

    it('should update album with full payload and return expected success code', async () => {
        const correctEndpoint = `/api/albums/${albumIdToUpdate}`;

        const fullAlbumDataPayload = {
            Title: 'Updated Album',
            ReleaseYear: 1966,
            ArtistId: 90
        };
      
        let response = await request(app)
              .patch(correctEndpoint)
              .send(fullAlbumDataPayload);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app)
              .patch(fallbackEndpoint)
              .send(fullAlbumDataPayload);
        }

        expect(response.status).toBe(200);
    });

    it('should update album with partial payload (payload doesn\'t contain all required fields) and return expected success code', async () => {
        const correctEndpoint = `/api/albums/${albumIdToUpdate}`;

        const partialAlbumDataPayload = { //doesn't contain all req fields
          ReleaseYear: 1967
        };
      
        let response = await request(app)
            .patch(correctEndpoint)
            .send(partialAlbumDataPayload);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app)
              .patch(fallbackEndpoint)
              .send(partialAlbumDataPayload);
        }

        expect(response.status).toBe(200);
    });

    it('should show that update was successful by returning updated record', async () => {
        const correctEndpoint = `/api/albums/${albumIdToUpdate}`;

        let response = await request(global.app).get(correctEndpoint);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        expect(response.status).toBe(200);
        expect(response.body.Title).toBe('Updated Album');
        expect([1966, 1967].includes(response.body.ReleaseYear)).toBe(true);
    });

    if(usingCorrectEndpoint) {
        //run additional tests
        it('should return 404 when attempting to update an album that doesn\'t exist', async () => {
            const nonExistentAlbumId = 9999;
          
            let response = await request(global.app)
                .patch(`/api/albums/${nonExistentAlbumId}`)
                .send(fullAlbumDataPayload);
    
            expect(response.status).toBe(404);
        });
    }
});

//GET ARTISTS
describe('GET /api/artists - Retrieve all artists', () => {
    const correctEndpoint = `/api/artists`;
  
    it('should return a status code between 200 and 299', async () => {
        let response = await request(app).get(correctEndpoint);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        // Assert that the status code is within the 200 range
        expect(response.status).toBeGreaterThanOrEqual(200);
        expect(response.status).toBeLessThan(300);
    });

    it('should return an array of artists from the database', async () => {
        let response = await request(app).get(correctEndpoint);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        expect(Array.isArray(response.body)).toBe(true);
    
        response.body.forEach(artist => {
            expect(typeof artist).toBe('object');
            expect(artist.ArtistId).not.toBeUndefined()
            expect(artist.Name).not.toBeUndefined()
        });
    });
})

//SEARCH ARTISTS
describe('GET /api/artists/search/:searchTerm - Search Artists', () => {
    const searchTerm = 'ing'
    const searchRegex = new RegExp(searchTerm, 'i')
    const correctEndpoint = `/api/artists/search/${searchTerm}`;

    it('should return a status code between 200 and 299', async () => {
        let response = await request(app).get(correctEndpoint);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        expect(response.status).toBeGreaterThanOrEqual(200);
        expect(response.status).toBeLessThan(300);
    });

    it('should return an array of artists from the database that match the search term', async () => {
        let response = await request(app).get(correctEndpoint);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        expect(Array.isArray(response.body)).toBe(true);
    
        response.body.forEach(artist => {
            expect(typeof artist).toBe('object');
            expect(artist.ArtistId).not.toBeUndefined()
            expect(artist.Name).toMatch(searchRegex)
        });
    });
})

//GET SINGLE ARTIST BY ID
describe('GET /api/artists/:id - Retrieve an album by id', () => {
    let usingCorrectEndpoint = true;
    const correctEndpoint = `/api/artists/${albumId}`;
  
    it('should return an artist with needed data fields when a valid ID is provided', async () => {
        const albumId = 128; // Rush
        let response = await request(global.app).get(correctEndpoint);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
        
        expect(response.status).toBe(200);
        expect(typeof response.body).toBe('object');
        expect(response.body.ArtistId).not.toBeUndefined()
        expect(response.body.Name).not.toBeUndefined()
    });

    if(usingCorrectEndpoint) {
        // run additional tests
        it('should return 404 when an artist is not found', async () => {
            const artistId = 9999; // Assuming this ID does not exist in the database
            let response = await request(global.app).get(correctEndpoint);
            expect(response.status).toBe(404);
        });      
    }
});

//DELETE SINGLE ARTIST BY ID
describe('DELETE /api/artists/:id - Delete an artist by id', () => {
    const artistIdToDelete = 118; // Pearl Jam
    const correctEndpoint = `/api/artists/${artistIdToDelete}`;
    let usingCorrectEndpoint = true;
    
    it('should delete an artist with existing id and return appropriate status', async () => {
        let response = await request(global.app).delete(correctEndpoint);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(global.app).delete(fallbackEndpoint);
        }
      
        // Assert that the status code is within the 200 range
        expect(response.status).toBeGreaterThanOrEqual(200);
        expect(response.status).toBeLessThan(300);
    });

    if(usingCorrectEndpoint) {
        // run additional tests
        it('should return 404 when attempting to delete an artist that doesn\'t exist', async () => {
            const nonExistentArtistId = 9999;
            let response = await request(global.app).delete(`/api/artists/${nonExistentArtistId}`);
            expect(response.status).toBe(404);
        });
    }
});

//CREATE ARTIST
describe('POST /api/artists - Create a new artist', () => {
    it('should create a new artist and return success code', async () => {
        const correctEndpoint = '/api/artists';
        const newArtist = {
            Name: 'Test Artist'
        };
        
        let response = await request(app).post(correctEndpoint).send(newArtist);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(global.app).post(fallbackEndpoint).send(newArtist);
        }

        expect([200, 201].includes(response.status)).toBe(true);
        expect(response.body.lastInsertRowid).not.toBeUndefined();
    });
});

//UPDATE ARTIST
describe('PATCH /api/artists/:id - Update an artist', () => {
    const artistIdToUpdate = 112; // Olodum
    const correctEndpoint = `/api/artists/${artistIdToUpdate}`;
    const updatePayload = {
         Name: 'Updated Artist'
    };
    let usingCorrectEndpoint = true;
  
    it('should update an artist and return success code', async () => {
        let response = await request(app).patch(correctEndpoint).send(updatePayload);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).patch(fallbackEndpoint).send(updatePayload);
        }

        expect(response.status).toBe(200);
    });

    it('should show that update was successful by returning updated record', async () => {
        let response = await request(app).get(correctEndpoint);

        if (response.status === 404) {
            usingCorrectEndpoint = false;
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        expect(response.status).toBe(200);
        expect(response.body.Name).toBe('Updated Artist');
    });

    if(usingCorrectEndpoint) {
        // run additional tests
        it('should return 404 when attempting to update an artist that doesn\'t exist', async () => {
            const nonExistentArtistId = 9999;
            let response = await request(app)
                .patch(`/api/artists/${nonExistentArtistId}`)
                .send(updatePayload);
            expect(response.status).toBe(404);
        });      
    }
});

//GET MEDIATYPES
describe('GET /api/mediatypes - Retrieve all mediatypes', () => {
    const correctEndpoint = `/api/mediatypes`;

    it('should return a status code between 200 and 299', async () => {
        let response = await request(app).get(correctEndpoint);
        
        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        expect(response.status).toBeGreaterThanOrEqual(200);
        expect(response.status).toBeLessThan(300);
    });

    it('should return an array of mediatypes from the database', async () => {
        let response = await request(app).get(correctEndpoint);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        expect(Array.isArray(response.body)).toBe(true);
        response.body.forEach(mediaType => {
            expect(typeof mediaType).toBe('object');
            expect(mediaType.MediaTypeId).not.toBeUndefined()
            expect(mediaType.Name).not.toBeUndefined()
        });
    });
})

//GET THEMES
describe('GET /api/themes - Retrieve all themes', () => {
    const correctEndpoint = `/api/themes`;
   
    it('should return a status code between 200 and 299', async () => {
        let response = await request(app).get(correctEndpoint);
        
        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        expect(response.status).toBeGreaterThanOrEqual(200);
        expect(response.status).toBeLessThan(300);
    });

    it('should return an array of themes from the database', async () => {
        let response = await request(app).get(correctEndpoint);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).get(fallbackEndpoint);
        }
      
        expect(Array.isArray(response.body)).toBe(true);
        response.body.forEach(theme => {
            expect(typeof theme).toBe('object');
            expect(theme.id).not.toBeUndefined()
            expect(theme.integrity).not.toBeUndefined()
            expect(theme.href).not.toBeUndefined()
            expect(theme.theme).not.toBeUndefined()
        });
    });
})

//VALIDATION
describe('VALIDATION TESTS', () => {
  
    it('CREATE ARTIST - missing name', async () => {
        const correctEndpoint = '/api/artists';
        const invalidArtistWithMissingName = { Name: '' };
    
        let response = await request(app).post(correctEndpoint).send(invalidArtistWithMissingName);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).post(fallbackEndpoint).send(invalidArtistWithMissingName);
        }
    
        expect(response.status).toBe(422);
    
        expect(response.body).toHaveProperty('validation');
        expect(response.body.validation).toHaveProperty('body');
    
        const { message, keys } = response.body.validation.body;
        expect(typeof message).toBe('string');
        expect(keys.length).toBeGreaterThan(0);
    
        const messages = message.includes('. ') ? message.split('. ') : [message];
    
        messages.forEach(msg => {
            expect(typeof msg).toBe('string');
            expect(msg.length).toBeGreaterThan(0);
        });
    });

    it('CREATE ARTIST - name too long', async () => {
        const correctEndpoint = '/api/artists';
        const invalidArtistWithNameTooLong = {
            Name: 'This name is too long fhkajsdhfkajsdhfkajsdhfkajsdhfkjasdhfkajsdhfkajsdhfkajsdhfkajsdhfkjasdhfkajsdhfkajshdsjadhfjahasdjd'
        };

        let response = await request(app).post(correctEndpoint).send(invalidArtistWithNameTooLong);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).post(fallbackEndpoint).send(invalidArtistWithNameTooLong);
        }
    
        expect(response.status).toBe(422);
        expect(response.body).toHaveProperty('validation');
        expect(response.body.validation).toHaveProperty('body');
    
        const { message, keys } = response.body.validation.body;
    
        expect(Array.isArray(keys)).toBe(true);
        expect(keys.length).toBeGreaterThan(0);
    
        const messages = message.includes('. ') ? message.split('. ') : [message];
      
        expect(messages.length).toBeGreaterThan(0);
    
        messages.forEach(msg => {
            expect(typeof msg).toBe('string');
            expect(msg.trim().length).toBeGreaterThan(0);
        });
    });

    it('CREATE ALBUM - missing title', async () => {
        const correctEndpoint = '/api/albums';
        const invalidAlbum = {
            Title: '',
            ArtistId: 102
        };

        let response = await request(app).post(correctEndpoint).send(invalidAlbum);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).post(fallbackEndpoint).send(invalidAlbum);
        }
    
        expect(response.status).toBe(422);
        expect(response.body).toHaveProperty('validation');
        expect(response.body.validation).toHaveProperty('body');
    
        const { message, keys } = response.body.validation.body;
    
        expect(Array.isArray(keys)).toBe(true);
        expect(keys.length).toBeGreaterThan(0);
    
        const messages = message.includes('. ') ? message.split('. ') : [message];
    
        expect(messages.length).toBeGreaterThan(0);
    
        messages.forEach(msg => {
            expect(typeof msg).toBe('string');
            expect(msg.trim().length).toBeGreaterThan(0);
        });
    });

    it('CREATE ALBUM - title too long', async () => {
        const correctEndpoint = '/api/albums';
        const invalidAlbum = {
            Title: 'This title is definitely way too long to pass validation', // > allowed length
            ArtistId: 102
        };
    
        let response = await request(app).post(correctEndpoint).send(invalidAlbum);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).post(fallbackEndpoint).send(invalidAlbum);
        }
    
        expect(response.status).toBe(422);
        expect(response.body).toHaveProperty('validation');
        expect(response.body.validation).toHaveProperty('body');
    
        const { message, keys } = response.body.validation.body;
    
        expect(Array.isArray(keys)).toBe(true);
        expect(keys.length).toBeGreaterThan(0);
    
        const messages = message.includes('. ') ? message.split('. ') : [message];
    
        expect(messages.length).toBeGreaterThan(0);
    
        messages.forEach(msg => {
            expect(typeof msg).toBe('string');
            expect(msg.trim().length).toBeGreaterThan(0);
        });
    });

    it('CREATE TRACK - missing name', async () => {
        const correctEndpoint = '/api/tracks';
        const invalidTrackWithMissingName = {
            Name: '',
            AlbumId: 77,
            MediaTypeId: 1,
            Milliseconds: 60000
        };

        let response = await request(app).post(correctEndpoint).send(invalidTrackWithMissingName);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).post(fallbackEndpoint).send(invalidTrackWithMissingName);
        }
    
        expect(response.status).toBe(422);
        expect(response.body).toHaveProperty('validation');
        expect(response.body.validation).toHaveProperty('body');
    
        const { message, keys } = response.body.validation.body;
    
        expect(Array.isArray(keys)).toBe(true);
        expect(keys.length).toBeGreaterThan(0);
    
        const messages = message.includes('. ') ? message.split('. ') : [message];
    
        expect(messages.length).toBeGreaterThan(0);
    
        messages.forEach(msg => {
            expect(typeof msg).toBe('string');
            expect(msg.trim().length).toBeGreaterThan(0);
        });
    });

    it('CREATE TRACK - missing AlbumId', async () => {
        const correctEndpoint = '/api/tracks';
        const invalidTrackWithMissingAlbumId = {
            Name: 'Test Track',
            MediaTypeId: 1,
            Milliseconds: 60000
        };

        let response = await request(app).post(correctEndpoint).send(invalidTrackWithMissingAlbumId);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).post(fallbackEndpoint).send(invalidTrackWithMissingAlbumId);
        }
    
        expect(response.status).toBe(422);
        expect(response.body).toHaveProperty('validation');
        expect(response.body.validation).toHaveProperty('body');
    
        const { message, keys } = response.body.validation.body;
    
        expect(Array.isArray(keys)).toBe(true);
        expect(keys.length).toBeGreaterThan(0);
    
        const messages = message.includes('. ') ? message.split('. ') : [message];
    
        expect(messages.length).toBeGreaterThan(0);
    
        messages.forEach(msg => {
            expect(typeof msg).toBe('string');
            expect(msg.trim().length).toBeGreaterThan(0);
        });
    });

    it('CREATE TRACK - missing MediaTypeId', async () => {
        const correctEndpoint = '/api/tracks';
        const invalidTrackMissingMediaTypeId = {
            Name: 'Test Track',
            AlbumId: 77,
            Milliseconds: 60000
        };

        let response = await request(app).post(correctEndpoint).send(invalidTrackMissingMediaTypeId);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).post(fallbackEndpoint).send(invalidTrackMissingMediaTypeId);
        }

        expect(response.status).toBe(422);
        expect(response.body).toHaveProperty('validation');
        expect(response.body.validation).toHaveProperty('body');
    
        const { message, keys } = response.body.validation.body;
    
        expect(Array.isArray(keys)).toBe(true);
        expect(keys.length).toBeGreaterThan(0);
    
        const messages = message.includes('. ') ? message.split('. ') : [message];
    
        expect(messages.length).toBeGreaterThan(0);
    
        messages.forEach(msg => {
            expect(typeof msg).toBe('string');
            expect(msg.trim().length).toBeGreaterThan(0);
        });
    });

    it('CREATE TRACK - missing Milliseconds', async () => {
        const correctEndpoint = '/api/tracks';
        const invalidTrackWithMissingMilliseconds = {
            Name: 'Test Track',
            AlbumId: 77,
            MediaTypeId: 1
        };

        let response = await request(app).post(correctEndpoint).send(invalidTrackWithMissingMilliseconds);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).post(fallbackEndpoint).send(invalidTrackWithMissingMilliseconds);
        }

        expect(response.status).toBe(422);
        expect(response.body).toHaveProperty('validation');
        expect(response.body.validation).toHaveProperty('body');
    
        const { message, keys } = response.body.validation.body;
    
        expect(Array.isArray(keys)).toBe(true);
        expect(keys.length).toBeGreaterThan(0);
    
        const messages = message.includes('. ') ? message.split('. ') : [message];
    
        expect(messages.length).toBeGreaterThan(0);
    
        messages.forEach(msg => {
            expect(typeof msg).toBe('string');
            expect(msg.trim().length).toBeGreaterThan(0);
        });
    });

    it('CREATE TRACK - name too long (> 200)', async () => {
        const correctEndpoint = '/api/tracks';
        const invalidTrackTitleTooLong = {
            Name: 'This title is too long sdjfhkasjdhfkasjdhfkajsdhfkajsdhfkajsdhfkajsdhfkajsdhfkajshdfkajsdhfkajshdfkajshdfkajshdfkjahsdfkajshdfkjashdfkajshdfkajshdfkjahsdfkjahsdfkjashdfkjahsdfkjashdfkjashdfkjahsdfkjahs',
            AlbumId: 77,
            MediaTypeId: 1,
            Milliseconds: 60000
        };

        let response = await request(app).post(correctEndpoint).send(invalidTrackTitleTooLong);

        if (response.status === 404) {
            const fallbackEndpoint = correctEndpoint.replace('/api','');
            console.warn(
                `⚠️ Warning: Expected endpoint "${correctEndpoint}" not found (404). This needs to be corrected. Trying fallback endpoint ${fallbackEndpoint}...`
            );
            response = await request(app).post(fallbackEndpoint).send(invalidTrackTitleTooLong);
        }

        expect(response.status).toBe(422);
        expect(response.body).toHaveProperty('validation');
        expect(response.body.validation).toHaveProperty('body');
    
        const { message, keys } = response.body.validation.body;
    
        expect(Array.isArray(keys)).toBe(true);
        expect(keys.length).toBeGreaterThan(0);
    
        const messages = message.includes('. ') ? message.split('. ') : [message];
    
        expect(messages.length).toBeGreaterThan(0);
    
        messages.forEach(msg => {
            expect(typeof msg).toBe('string');
            expect(msg.trim().length).toBeGreaterThan(0);
        });
    });
})

import { Joi } from "celebrate";

//Schema for new artists
const artistFields = {
    Name: Joi.string().trim().max(120)
}

export const createArtistSchema = Joi.object({
    ...artistFields,
    Name: artistFields.Name.required()
})

export const updateArtistSchema = Joi.object({
    ...artistFields
}).min(1).message("Update payload can not be empty");




//Schema for new albums
const albumFields = {
    Title: Joi.string().trim().max(120),
    ArtistId: Joi.number().integer().positive(),
    AlbumArt: Joi.string().trim().max(255),
    ReleaseYear: Joi.number().integer()
}

export const createAlbumSchema = Joi.object({
    ...albumFields,
    Title: albumFields.Title.required(),
    ArtistId: albumFields.ArtistId.required()
});

export const updateAlbumSchema = Joi.object({
    ...albumFields
}).min(1).message("Update payload can not be empty");




// Schema for new tracks
const trackFields = {
    Name: Joi.string().trim().max(200),
    AlbumId: Joi.number().integer().positive(),
    MediaTypeId: Joi.number().integer().positive(),
    GenreId: Joi.number().integer().positive(),
    Composer: Joi.string().max(220),
    Milliseconds: Joi.number().integer().positive(),
    Bytes: Joi.number().integer().min(0),
    UnitPrice: Joi.number().precision(2).min(0).max(10)
}

export const createTrackSchema = Joi.object({
    ...trackFields,
    Name: trackFields.Name.required(),
    AlbumId: trackFields.AlbumId.required(),
    MediaTypeId: trackFields.MediaTypeId.required(),
    Milliseconds: trackFields.Milliseconds.required()
});

export const updateTrackSchema = Joi.object({
    ...trackFields
}).min(1).message("Update payload can not be empty");


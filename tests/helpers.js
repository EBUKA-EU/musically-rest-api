import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after } from 'node:test';

// Start the app on a free port with its own temporary database and upload folder,
// so tests never touch the real data and can run in any order, any number of times.
export async function startApp() {
    const tempDir = mkdtempSync(join(tmpdir(), 'musically-'));
    const uploadDir = join(tempDir, 'uploads');
    const dbPath = join(tempDir, 'test.sqlite');

    mkdirSync(uploadDir);
    copyFileSync(fileURLToPath(new URL('../database/chinook-backup-copy.sqlite', import.meta.url)), dbPath);
    process.env.DB_PATH = dbPath;
    process.env.UPLOAD_DIR = uploadDir;

    // imported here because the app reads these settings when it loads
    const { app } = await import('../app.js');
    const { db } = await import('../utils/db.js');
    const server = await new Promise((resolve, reject) => {
        const listening = app.listen(0, (err) => err ? reject(err) : resolve(listening));
    });

    after(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
        db.close();
        rmSync(tempDir, { recursive: true, force: true });
    });

    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    // Send a request; plain objects and strings go as JSON, FormData goes as is
    async function request(method, path, body) {
        const options = { method };
        if (body instanceof FormData) {
            options.body = body;
        } else if (body !== undefined) {
            options.headers = { 'Content-Type': 'application/json' };
            options.body = typeof body === 'string' ? body : JSON.stringify(body);
        }

        const response = await fetch(baseUrl + path, options);
        const text = await response.text();
        const isJson = response.headers.get('content-type')?.includes('application/json');
        return { status: response.status, headers: response.headers, body: isJson ? JSON.parse(text) : text };
    }

    return { request, uploadDir };
}

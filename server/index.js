// A small JSON API over database/queries, for the React client in client/.
// Local development only: there is no authentication, so it listens on localhost.
const http = require('node:http');
const connect = require('./connect');
const CreateArtist = require('../database/queries/CreateArtist');
const DeleteArtist = require('../database/queries/DeleteArtist');
const EditArtist = require('../database/queries/EditArtist');
const FindArtist = require('../database/queries/FindArtist');
const ListArtists = require('../database/queries/ListArtists');

const PORT = Number(process.env.PORT) || 4000;
const FIELDS = ['name', 'age', 'yearsActive', 'image', 'genre', 'website', 'netWorth', 'labelName', 'retired', 'albums'];

class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

async function readArtist(request) {
    // Requiring JSON also stops other websites posting here with a plain form.
    if (!/^application\/json/.test(request.headers['content-type'] || '')) {
        throw new HttpError(415, 'Send JSON.');
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
        size += chunk.length;
        if (size > 1e6) throw new HttpError(413, 'That is too large.');
        chunks.push(chunk);
    }
    let body;
    try {
        body = JSON.parse(Buffer.concat(chunks).toString());
    } catch (error) {
        throw new HttpError(400, 'That is not valid JSON.');
    }
    if (!body || typeof body.name !== 'string' || !body.name.trim()) {
        throw new HttpError(400, 'Give the artist a name.');
    }
    return Object.fromEntries(FIELDS.filter((field) => field in body).map((field) => [field, body[field]]));
}

async function findOr404(id) {
    const artist = await FindArtist(id);
    if (!artist) throw new HttpError(404, 'That artist no longer exists.');
    return artist;
}

async function route(request) {
    const match = /^\/api\/artists(?:\/([^/?]+))?\/?(?:\?.*)?$/.exec(request.url);
    if (!match) throw new HttpError(404, 'Not found.');
    const id = match[1];
    const { method } = request;

    if (!id && method === 'GET') return [200, await ListArtists()];
    if (!id && method === 'POST') return [201, await CreateArtist(await readArtist(request))];
    if (id && method === 'GET') return [200, await findOr404(id)];
    if (id && method === 'PUT') {
        const props = await readArtist(request);
        await findOr404(id);
        await EditArtist(id, props);
        return [200, await findOr404(id)];
    }
    if (id && method === 'DELETE') {
        await DeleteArtist(id);
        return [204];
    }
    throw new HttpError(405, 'Method not allowed.');
}

const server = http.createServer(async (request, response) => {
    let status;
    let body;
    try {
        [status, body] = await route(request);
    } catch (error) {
        const badInput = error.name === 'CastError' || error.name === 'ValidationError';
        status = error.status || (badInput ? 400 : 500);
        let message = error.message;
        if (error.name === 'CastError') message = 'That is not a valid id or value.';
        if (status === 500) message = 'Something went wrong on the server.';
        body = { error: message };
        if (status === 500) console.error(error);
    }
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(body === undefined ? undefined : JSON.stringify(body));
});

connect()
    .then(() => server.listen(PORT, '127.0.0.1', () => console.log(`API on http://127.0.0.1:${PORT}/api/artists`)))
    .catch((error) => {
        console.error(`Could not connect to MongoDB: ${error.message}`);
        process.exit(1);
    });

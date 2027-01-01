// Loads the demo artists into an empty collection. Never overwrites existing data.
const mongoose = require('mongoose');
const connect = require('./connect');
const Artist = require('../database/models/artist');

(async () => {
    const { seedArtists } = await import('../client/src/data/seed.js');
    await connect();
    if (await Artist.estimatedDocumentCount()) {
        console.log('The artists collection already has data, so nothing was added.');
    } else {
        await Artist.insertMany(seedArtists);
        console.log(`Added ${seedArtists.length} demo artists.`);
    }
    await mongoose.disconnect();
})().catch((error) => {
    console.error(error.message);
    process.exit(1);
});

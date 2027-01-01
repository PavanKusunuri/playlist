const Artist = require('../models/artist');

module.exports = () => {
    return Artist.find({}).sort({ _id: -1 })
};

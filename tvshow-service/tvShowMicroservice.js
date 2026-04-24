const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const mongoose = require('mongoose');

/* ---------------- DB CONNECTION ---------------- */

mongoose.connect('mongodb://127.0.0.1:27017/streamingDB')
  .then(() => console.log("MongoDB connecté pour TV Show Service"))
  .catch(err => console.log(err));

const TVShowSchema = new mongoose.Schema({
  title: String,
  description: String
});

const TVShow = mongoose.model("TVShow", TVShowSchema);

/* ---------------- PROTO LOAD ---------------- */

const tvShowProtoPath = 'tvShow.proto';

const tvShowProtoDefinition = protoLoader.loadSync(tvShowProtoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const tvShowProto = grpc.loadPackageDefinition(tvShowProtoDefinition).tvShow;

/* ---------------- SERVICE ---------------- */

const tvShowService = {

  // GET ONE
  async getTvshow(call, callback) {
    try {
      const tvShow = await TVShow.findById(call.request.tv_show_id);

      if (!tvShow) {
        return callback({
          code: grpc.status.NOT_FOUND,
          message: "Série TV non trouvée"
        });
      }

      callback(null, {
        tv_show: {
          id: tvShow._id.toString(),
          title: tvShow.title,
          description: tvShow.description
        }
      });

    } catch (error) {
      callback(error);
    }
  },

  // GET ALL
  async searchTvshows(call, callback) {
    try {
      const tvShows = await TVShow.find();

      const formattedTVShows = tvShows.map(show => ({
        id: show._id.toString(),
        title: show.title,
        description: show.description
      }));

      callback(null, {
        tv_shows: formattedTVShows
      });

    } catch (error) {
      callback(error);
    }
  },

  // CREATE
  async createTvshow(call, callback) {
    try {
      const newTVShow = await TVShow.create({
        title: call.request.title,
        description: call.request.description
      });

      callback(null, {
        tv_show: {
          id: newTVShow._id.toString(),
          title: newTVShow.title,
          description: newTVShow.description
        }
      });

    } catch (error) {
      callback(error);
    }
  },

  // UPDATE
  async updateTvshow(call, callback) {
    try {
      const updatedTVShow = await TVShow.findByIdAndUpdate(
        call.request.id,
        {
          title: call.request.title,
          description: call.request.description
        },
        { new: true }
      );

      callback(null, {
        tv_show: {
          id: updatedTVShow._id.toString(),
          title: updatedTVShow.title,
          description: updatedTVShow.description
        }
      });

    } catch (error) {
      callback(error);
    }
  },

  // DELETE
  async deleteTvshow(call, callback) {
    try {
      await TVShow.findByIdAndDelete(call.request.id);

      callback(null, {
        message: "Série TV supprimée avec succès"
      });

    } catch (error) {
      callback(error);
    }
  }
};

/* ---------------- SERVER ---------------- */

const server = new grpc.Server();

server.addService(
  tvShowProto.TVShowService.service,
  tvShowService
);

const port = 50052;

server.bindAsync(
  `0.0.0.0:${port}`,
  grpc.ServerCredentials.createInsecure(),
  (err, port) => {
    if (err) {
      console.error(err);
      return;
    }

    console.log(`TV Show Microservice running on port ${port}`);
  }
);
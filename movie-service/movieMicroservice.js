const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const mongoose = require('mongoose');

/* ---------------- DB CONNECTION ---------------- */

mongoose.connect('mongodb://127.0.0.1:27017/streamingDB')
  .then(() => console.log("MongoDB connecté pour Movie Service"))
  .catch(err => console.log(err));

const MovieSchema = new mongoose.Schema({
  title: String,
  description: String
});

const Movie = mongoose.model("Movie", MovieSchema);

/* ---------------- PROTO LOAD ---------------- */

const movieProtoPath = 'movie.proto';

const movieProtoDefinition = protoLoader.loadSync(movieProtoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const movieProto = grpc.loadPackageDefinition(movieProtoDefinition).movie;

/* ---------------- SERVICE ---------------- */

const movieService = {

  // GET ONE
  async getMovie(call, callback) {
    try {
      const movie = await Movie.findById(call.request.movie_id);

      if (!movie) {
        return callback({
          code: grpc.status.NOT_FOUND,
          message: "Film non trouvé"
        });
      }

      callback(null, {
        movie: {
          id: movie._id.toString(),
          title: movie.title,
          description: movie.description
        }
      });

    } catch (error) {
      callback(error);
    }
  },

  // GET ALL
  async searchMovies(call, callback) {
    try {
      const movies = await Movie.find();

      const formattedMovies = movies.map(movie => ({
        id: movie._id.toString(),
        title: movie.title,
        description: movie.description
      }));

      callback(null, {
        movies: formattedMovies
      });

    } catch (error) {
      callback(error);
    }
  },

  // CREATE
  async createMovie(call, callback) {
    try {
      const newMovie = await Movie.create({
        title: call.request.title,
        description: call.request.description
      });

      callback(null, {
        movie: {
          id: newMovie._id.toString(),
          title: newMovie.title,
          description: newMovie.description
        }
      });

    } catch (error) {
      callback(error);
    }
  },

  // UPDATE
  async updateMovie(call, callback) {
    try {
      const updatedMovie = await Movie.findByIdAndUpdate(
        call.request.id,
        {
          title: call.request.title,
          description: call.request.description
        },
        { new: true }
      );

      callback(null, {
        movie: {
          id: updatedMovie._id.toString(),
          title: updatedMovie.title,
          description: updatedMovie.description
        }
      });

    } catch (error) {
      callback(error);
    }
  },

  // DELETE
  async deleteMovie(call, callback) {
    try {
      await Movie.findByIdAndDelete(call.request.id);

      callback(null, {
        message: "Film supprimé avec succès"
      });

    } catch (error) {
      callback(error);
    }
  }
};

/* ---------------- SERVER ---------------- */

const server = new grpc.Server();

server.addService(
  movieProto.MovieService.service,
  movieService
);

const port = 50051;

server.bindAsync(
  `0.0.0.0:${port}`,
  grpc.ServerCredentials.createInsecure(),
  (err, port) => {
    if (err) {
      console.error(err);
      return;
    }

    console.log(`Movie Microservice running on port ${port}`);
  }
);
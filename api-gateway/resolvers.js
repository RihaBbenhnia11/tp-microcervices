const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

/* ---------------- LOAD PROTO ---------------- */

const movieProtoDefinition = protoLoader.loadSync('movie.proto', {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const tvShowProtoDefinition = protoLoader.loadSync('tvShow.proto', {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const movieProto = grpc.loadPackageDefinition(movieProtoDefinition).movie;
const tvShowProto = grpc.loadPackageDefinition(tvShowProtoDefinition).tvShow;

/* ---------------- CLIENTS ---------------- */

const movieClient = new movieProto.MovieService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

const tvShowClient = new tvShowProto.TVShowService(
  'localhost:50052',
  grpc.credentials.createInsecure()
);

/* ---------------- RESOLVERS ---------------- */

const resolvers = {
  Query: {
    movie: (_, { id }) => {
      return new Promise((resolve, reject) => {
        movieClient.getMovie(
          { movie_id: id },
          (err, response) => {
            if (err) reject(err);
            else resolve(response.movie);
          }
        );
      });
    },

    movies: () => {
      return new Promise((resolve, reject) => {
        movieClient.searchMovies(
          {},
          (err, response) => {
            if (err) reject(err);
            else resolve(response.movies);
          }
        );
      });
    },

    tvShow: (_, { id }) => {
      return new Promise((resolve, reject) => {
        tvShowClient.getTvshow(
          { tv_show_id: id },
          (err, response) => {
            if (err) reject(err);
            else resolve(response.tv_show);
          }
        );
      });
    },

    tvShows: () => {
      return new Promise((resolve, reject) => {
        tvShowClient.searchTvshows(
          {},
          (err, response) => {
            if (err) reject(err);
            else resolve(response.tv_shows);
          }
        );
      });
    }
  },

  Mutation: {
    createMovie: (_, args) => {
      return new Promise((resolve, reject) => {
        movieClient.createMovie(
          args,
          (err, response) => {
            if (err) reject(err);
            else resolve(response.movie);
          }
        );
      });
    },

    updateMovie: (_, args) => {
      return new Promise((resolve, reject) => {
        movieClient.updateMovie(
          args,
          (err, response) => {
            if (err) reject(err);
            else resolve(response.movie);
          }
        );
      });
    },

    deleteMovie: (_, { id }) => {
      return new Promise((resolve, reject) => {
        movieClient.deleteMovie(
          { id },
          (err, response) => {
            if (err) reject(err);
            else resolve(response.message);
          }
        );
      });
    },

    createTvShow: (_, args) => {
      return new Promise((resolve, reject) => {
        tvShowClient.createTvshow(
          args,
          (err, response) => {
            if (err) reject(err);
            else resolve(response.tv_show);
          }
        );
      });
    },

    updateTvShow: (_, args) => {
      return new Promise((resolve, reject) => {
        tvShowClient.updateTvshow(
          args,
          (err, response) => {
            if (err) reject(err);
            else resolve(response.tv_show);
          }
        );
      });
    },

    deleteTvShow: (_, { id }) => {
      return new Promise((resolve, reject) => {
        tvShowClient.deleteTvshow(
          { id },
          (err, response) => {
            if (err) reject(err);
            else resolve(response.message);
          }
        );
      });
    }
  }
};

module.exports = resolvers;
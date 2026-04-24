const express = require('express');
const cors = require('cors');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express4');

const fs = require('fs');
const resolvers = require('./resolvers');

/* ---------------- APP ---------------- */

const app = express();
app.use(cors());
app.use(express.json());

/* ---------------- GRAPHQL ---------------- */

const typeDefs = fs.readFileSync('./schema.gql', 'utf8');

const server = new ApolloServer({
  typeDefs,
  resolvers
});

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

/* ---------------- REST MOVIES ---------------- */

app.get('/movies', (req, res) => {
  movieClient.searchMovies({}, (err, response) => {
    if (err) return res.status(500).send(err);
    res.json(response.movies);
  });
});

app.get('/movies/:id', (req, res) => {
  movieClient.getMovie(
    { movie_id: req.params.id },
    (err, response) => {
      if (err) return res.status(500).send(err);
      res.json(response.movie);
    }
  );
});

app.post('/movies', (req, res) => {
  movieClient.createMovie(
    req.body,
    (err, response) => {
      if (err) return res.status(500).send(err);
      res.json(response.movie);
    }
  );
});

app.put('/movies/:id', (req, res) => {
  movieClient.updateMovie(
    {
      id: req.params.id,
      ...req.body
    },
    (err, response) => {
      if (err) return res.status(500).send(err);
      res.json(response.movie);
    }
  );
});

app.delete('/movies/:id', (req, res) => {
  movieClient.deleteMovie(
    { id: req.params.id },
    (err, response) => {
      if (err) return res.status(500).send(err);
      res.json(response);
    }
  );
});

/* ---------------- REST TV SHOWS ---------------- */

app.get('/tvshows', (req, res) => {
  tvShowClient.searchTvshows({}, (err, response) => {
    if (err) return res.status(500).send(err);
    res.json(response.tv_shows);
  });
});

app.get('/tvshows/:id', (req, res) => {
  tvShowClient.getTvshow(
    { tv_show_id: req.params.id },
    (err, response) => {
      if (err) return res.status(500).send(err);
      res.json(response.tv_show);
    }
  );
});

app.post('/tvshows', (req, res) => {
  tvShowClient.createTvshow(
    req.body,
    (err, response) => {
      if (err) return res.status(500).send(err);
      res.json(response.tv_show);
    }
  );
});

app.put('/tvshows/:id', (req, res) => {
  tvShowClient.updateTvshow(
    {
      id: req.params.id,
      ...req.body
    },
    (err, response) => {
      if (err) return res.status(500).send(err);
      res.json(response.tv_show);
    }
  );
});

app.delete('/tvshows/:id', (req, res) => {
  tvShowClient.deleteTvshow(
    { id: req.params.id },
    (err, response) => {
      if (err) return res.status(500).send(err);
      res.json(response);
    }
  );
});

/* ---------------- START GRAPHQL ---------------- */

async function startServer() {
  await server.start();

  app.use(
    '/graphql',
    expressMiddleware(server)
  );

  app.listen(3000, () => {
    console.log("API Gateway running on port 3000");
  });
}

startServer();
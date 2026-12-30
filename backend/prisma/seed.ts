import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Clean existing data
  await prisma.favorite.deleteMany();
  await prisma.recognitionJob.deleteMany();
  await prisma.user.deleteMany();
  await prisma.movie.deleteMany();

  // Create sample movies
  const movies = await Promise.all([
    prisma.movie.create({
      data: {
        title: 'The Shawshank Redemption',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BMDFlYTk3OTAtZjZlNC00YzQ5LWFlMzEtMWFlZDA5ZjhhZDQ0XkEyXkFqcGdeQXVyNzIxMzAwNzE@._V1_SX300.jpg',
        synopsis:
          'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.',
        cast: 'Tim Robbins, Morgan Freeman, Bob Gunton',
        year: 1994,
        releaseDate: new Date('1994-09-23'),
        imdbId: 'tt0111161',
        tmdbId: 278,
      },
    }),
    prisma.movie.create({
      data: {
        title: 'The Dark Knight',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg',
        synopsis:
          'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest tests to fight injustice.',
        cast: 'Christian Bale, Heath Ledger, Aaron Eckhart',
        year: 2008,
        releaseDate: new Date('2008-07-18'),
        imdbId: 'tt0468569',
        tmdbId: 155,
      },
    }),
    prisma.movie.create({
      data: {
        title: 'Inception',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BMjAxMzc5ZDctNDg2YS00MWVlLTk1ZmEtNWY0ZDcxNTA5NjQ0XkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg',
        synopsis:
          'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea.',
        cast: 'Leonardo DiCaprio, Marion Cotillard, Ellen Page',
        year: 2010,
        releaseDate: new Date('2010-07-16'),
        imdbId: 'tt1375666',
        tmdbId: 27205,
      },
    }),
    prisma.movie.create({
      data: {
        title: 'Pulp Fiction',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BNjQ3NzQzOTItMzQ4ZC00ZjUyLWE4MjYtOWJlOWY3MzcwY2IwXkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg',
        synopsis:
          'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.',
        cast: 'John Travolta, Samuel L. Jackson, Uma Thurman',
        year: 1994,
        releaseDate: new Date('1994-05-21'),
        imdbId: 'tt0110912',
        tmdbId: 680,
      },
    }),
    prisma.movie.create({
      data: {
        title: 'Forrest Gump',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BNWIwODRlYzAtY2FjNy00ZjA5LWJhN2YtMzQ5OTMxY2FhMzQ4XkEyXkFqcGdeQXVyODk4OTc3MTY@._V1_SX300.jpg',
        synopsis:
          'The presidencies of Kennedy and Johnson, the Vietnam War, the Watergate scandal and other historical events unfold from the perspective of an Alabama man.',
        cast: 'Tom Hanks, Sally Field, Gary Sinise',
        year: 1994,
        releaseDate: new Date('1994-07-06'),
        imdbId: 'tt0109830',
        tmdbId: 13,
      },
    }),
    prisma.movie.create({
      data: {
        title: 'Interstellar',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDktN2IxOS00OGEyLWFmMjktY2FiMGZkNWIyODZiXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg',
        synopsis:
          'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
        cast: 'Matthew McConaughey, Anne Hathaway, Jessica Chastain',
        year: 2014,
        releaseDate: new Date('2014-11-07'),
        imdbId: 'tt0816692',
        tmdbId: 157336,
      },
    }),
  ]);

  // Create test users
  const hashedPassword = await bcrypt.hash('password123', 10);
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'test@example.com',
        passwordHash: hashedPassword,
      },
    }),
    prisma.user.create({
      data: {
        email: 'user@example.com',
        passwordHash: hashedPassword,
      },
    }),
  ]);

  // Create sample favorites
  await prisma.favorite.create({
    data: {
      userId: users[0].id,
      movieId: movies[0].id,
    },
  });

  await prisma.favorite.create({
    data: {
      userId: users[0].id,
      movieId: movies[1].id,
    },
  });

  // Create sample recognition jobs
  await prisma.recognitionJob.create({
    data: {
      userId: users[0].id,
      mediaType: 'audio',
      mediaUrl: 's3://moviefi-bucket/audio/sample1.wav',
      status: 'completed',
      recognizedMovieId: movies[0].id,
      confidence: 0.95,
    },
  });

  console.log('Seed completed successfully!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

import Treasure from "../models/treasure";
import Movie from "../models/movie";
import { NewTreasure } from "../types";
import TreasureActivity from "../models/treasureActivity";
import { SendMessageCommand } from "@aws-sdk/client-sqs";
import config from "../utils/config";
import { sqs } from "../utils/aws";

const getAll = async () => {
  const allTreasures = await Treasure.find({}).populate(
    "movie",
    "title yearReleased originCountry runTime tmdbId posterUrl backdropUrl mpaaRating",
  );
  return allTreasures;
};

const getAllDetailed = async () => {
  const allTreasures = await Treasure.find({}).populate("movie");
  return allTreasures;
};

const findAndUpdateLinkedMovie = async (entry: NewTreasure) => {
  let movie;
  if (entry.movie.tmdbId) {
    movie = await Movie.findOne({ tmdbId: entry.movie.tmdbId });
  } else {
    movie = await Movie.findOne({
      title: entry.movie.title,
      yearReleased: entry.movie.yearReleased,
    });
  }
  if (movie) {
    movie.yearReleased = entry.movie.yearReleased;
    movie.originCountry = entry.movie.originCountry;
    movie.runTime = entry.movie.runTime;
    movie.mpaaRating = entry.movie.mpaaRating;
    movie.posterUrl = entry.movie.posterUrl;
  } else {
    movie = new Movie({
      ...entry.movie,
    });
  }

  return await movie.save();
};

const addTreasure = async (treasure: NewTreasure) => {
  const movie = await findAndUpdateLinkedMovie(treasure);

  const newTreasure = new Treasure({
    ...treasure,
    movie: movie._id,
  });

  const addedTreasure = await newTreasure.save();
  return await addedTreasure.populate("movie");
};

const updateTreasure = async (
  id: string,
  user: string,
  treasure: NewTreasure,
) => {
  const treasureToUpdate = await Treasure.findById(id);
  if (!treasureToUpdate) {
    throw Error("Not found");
  } else {
    const movie = await findAndUpdateLinkedMovie(treasure);

    const updateMessage = {
      type: "TREASURE_UPDATED",
      user: user,
      movieId: movie.id,
      troveId: id,
      old: { ratings: treasureToUpdate.ratings },
    };

    treasureToUpdate.set({
      ...treasure,
      movie: movie._id,
    });

    const updatedTreasure = await treasureToUpdate.save();

    // Add message to SQS queue
    await sqs.send(
      new SendMessageCommand({
        QueueUrl: config.SQS_QUEUE_URL!,
        MessageBody: JSON.stringify({
          ...updateMessage,
          new: { ratings: updatedTreasure.ratings },
        }),
      }),
    );

    return await updatedTreasure.populate("movie");
  }
};

const deleteTreasure = async (id: string) => {
  return await Treasure.findByIdAndDelete(id);
};

const getTreasureActivity = async (id: string) => {
  const activities = await TreasureActivity.find({ troveId: id }).sort({
    createdAt: -1,
  });
  return activities;
};

export default {
  getAll,
  getAllDetailed,
  addTreasure,
  updateTreasure,
  deleteTreasure,
  getTreasureActivity,
};

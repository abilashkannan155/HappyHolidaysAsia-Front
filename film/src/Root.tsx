import React from "react";
import {Composition} from "remotion";
import {TravelHistoryFilm} from "./TravelHistoryFilm";
export const FilmRoot: React.FC = () => <Composition id="HappyHolidaysAsiaTravelHistory" component={TravelHistoryFilm} durationInFrames={2250} fps={30} width={1920} height={1080} defaultProps={{}} />;
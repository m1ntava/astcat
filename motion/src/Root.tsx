import { Composition } from "remotion";
import { Visit, Estimate } from "./Composition";

export const RemotionRoot = () => (
  <>
    <Composition
      id="Visit"
      component={Visit}
      width={960}
      height={720}
      fps={25}
      durationInFrames={400}
    />
    <Composition
      id="Estimate"
      component={Estimate}
      width={960}
      height={720}
      fps={25}
      durationInFrames={400}
    />
  </>
);

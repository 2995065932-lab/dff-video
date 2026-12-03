import { Composition } from "remotion";
import { DFFComposition } from "./DFF";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DFF"
        component={DFFComposition}
        durationInFrames={1800}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};

import StudioHeader from "../components/studio/StudioHeader";
import StudioEnvironment from "../components/studio/StudioEnvironment";
import StudioDirect from "../components/studio/StudioDirect";
import StudioProcess from "../components/studio/StudioProcess";
import StudioWork from "../components/studio/StudioWork";
import TeamGrid from "../components/studio/TeamGrid";
import StudioBrands from "../components/studio/StudioBrands";
import FinalCTA from "../components/home/FinalCta";

function Studio() {
  return (
    <main className="bg-[#0B0B0B] text-white">
      <StudioHeader />
      <StudioEnvironment />
      {/*
      <StudioDirect />
      <StudioProcess /> 
          <StudioWork />
          */}
      <TeamGrid />
      <StudioBrands />
      <FinalCTA eyebrow="The next chapter starts here" />
    </main>
  );
}

export default Studio;

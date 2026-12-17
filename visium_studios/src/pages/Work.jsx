import { motion as Motion } from "framer-motion";
import WorkGrid from "../components/work/WorkGrid";
import projects from "../data/projects";
import TextScramble from "../shared/TextScramble";
import Footer from "../components/work/Footer";
import WorkComingSoonDialog from "../shared/WorkComingSoonDialog";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

function Work() {
  return (
    <section id="work" className="bg-[#0B0B0B] py-24 text-white md:py-32">
      {/* Overlay scope: covers the heading and the project grid only.
          overflow-clip (not overflow-hidden) so the dialog's sticky card works. */}
      <div className="relative overflow-clip">
        <Motion.div
          className="site-container mb-14 md:mb-20"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
        >
          <h1>
            <span className="text-[clamp(2rem,8vw,5rem)] font-normal leading-[1] sm:text-[clamp(2.5rem,7vw,5rem)] sm:leading-[1.02] md:text-[clamp(3rem,5vw,5rem)] md:leading-[1.06]">
              <TextScramble>
                A selection of identities, digital experiences and connected
                brand work built for ambitious brands.
              </TextScramble>
            </span>
          </h1>
        </Motion.div>

        <div className="site-container">
          <WorkGrid projects={projects} />
        </div>

        <WorkComingSoonDialog />
      </div>

      {/* Outside the overlay scope, so it stays clear. */}
      <div className="site-container">
        <Footer />
      </div>
    </section>
  );
}

export default Work;

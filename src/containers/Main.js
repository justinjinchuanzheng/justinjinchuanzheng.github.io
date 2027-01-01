import React, {useEffect} from "react";
import {useLocation} from "react-router-dom";
import Header from "../components/header/Header";
import Greeting from "./greeting/Greeting";
import Skills from "./skills/Skills";
import StackProgress from "./skillProgress/skillProgress";
import WorkExperience from "./workExperience/WorkExperience";
import Projects from "./projects/Projects";
import StartupProject from "./StartupProjects/StartupProject";
import Blogs from "./blogs/Blogs";
import Footer from "../components/footer/Footer";
import Talks from "./talks/Talks";
import Podcast from "./podcast/Podcast";
import Education from "./education/Education";
import ResearchAppointments from "./researchAppointments/ResearchAppointments";
import ScrollToTopButton from "./topbutton/Top";
import Twitter from "./twitter-embed/twitter";
import {StyleProvider} from "../contexts/StyleContext";
import {useLocalStorage} from "../hooks/useLocalStorage";
import "./Main.scss";

const Main = ({initialView = true}) => {
  // Keep the same player mounted when switching between / and #about.
  const [animateGreeting] = React.useState(initialView);
  const location = useLocation();
  const [isDark, setIsDark] = useLocalStorage("isDark", true);

  useEffect(() => {
    const sectionMap = {
      "/about": "about",
      "/education": "education",
      "/research": "skills",
      "/blogs": "blogs",
      "/talks": "talks",
      "/resume": "resume"
    };

    const sectionId = sectionMap[location.pathname];

    if (sectionId) {
      const scrollTimer = setTimeout(() => {
        const section = document.getElementById(sectionId);

        if (section) {
          section.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }
      }, 100);

      return () => clearTimeout(scrollTimer);
    }
  }, [location.pathname]);

  const changeTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <div className={isDark ? "dark-mode" : null}>
      <StyleProvider value={{isDark: isDark, changeTheme: changeTheme}}>
        <Header />
        <Greeting animate={animateGreeting} />
        <Education />
        <ResearchAppointments />
        <Skills />
        <StackProgress />
        <WorkExperience />
        <Projects />
        <StartupProject />
        <Blogs />
        <Talks />
        <Twitter />
        <Podcast />
        <Footer />
        <ScrollToTopButton />
      </StyleProvider>
    </div>
  );
};

export default Main;
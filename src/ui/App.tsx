import { text } from "../text.ts";
import { Cover } from "./Cover.tsx";
import { Footer } from "./Footer.tsx";
import { BottomBar } from "./letter/BottomBar.tsx";
import { SideColumn } from "./letter/SideColumn.tsx";
import { Picker } from "./picker/Picker.tsx";
import { QuietBar } from "./QuietBar.tsx";
import { useMediaQuery } from "./useMediaQuery.ts";

export function App() {
  const wide = useMediaQuery("(min-width: 960px)");
  return (
    <>
      <Cover />
      <main className="desk">
        <a className="skip" href="#letter">
          {text.image.open}
        </a>
        <Picker wide={wide} />
        {wide && <SideColumn />}
      </main>
      <Footer />
      <QuietBar spots={wide ? ["list"] : undefined} />
      {!wide && <BottomBar />}
    </>
  );
}

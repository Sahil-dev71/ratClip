import { Show } from "@clerk/nextjs";
import {LandingPage,Dashboard} from "../Dashboard"

export default function Home() {
  return (
    <div>
      <Show when="signed-out">
          <LandingPage/>
      </Show>
      <Show when="signed-in">
        <Dashboard/>
      </Show>
    </div>
  );
}

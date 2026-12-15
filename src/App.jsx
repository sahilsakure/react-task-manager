import { TaskProvider } from "./store/TaskContext";
import Tidewell from "./designs/tidewell/Tidewell";

export default function App() {
  return (
    <TaskProvider>
      <Tidewell />
    </TaskProvider>
  );
}

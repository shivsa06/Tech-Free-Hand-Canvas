import { BrowserRouter, Route, Routes } from "react-router-dom";
import FreehandCanvas from "./component/FreehandCanvas";
// import TemplateBuilder from "./component/TemplateBuilder";

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<FreehandCanvas />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;

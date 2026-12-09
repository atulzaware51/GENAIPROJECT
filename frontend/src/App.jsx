import React from "react";
import { RouterProvider } from "react-router-dom";
import { AuthProvider } from "./features/auth/auth.context";
import { router } from "./app.routes.jsx";
import { InterviewProvider } from "./features/interview/interview.context.jsx";
function App() {
  return (
    <AuthProvider>
      {/* <RouterProvider router={router} /> */}
      <InterviewProvider>
         <RouterProvider router={router} />
         </InterviewProvider>
    </AuthProvider>
  );
}

export default App;

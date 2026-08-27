import React from "react";

function Dashboard() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loginFunction = async () => {
    try {
      setLoading(true);
      setMessage("Fetching the login url");
      const res = await fetch("/api/auth/insta", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const response = await res.json();
      setMessage(response.message);

      if (response.status !== 200) {
        setLoading(false);
        return setMessage("user must be logged-in");
      }
      setLoading(false);
      window.location.replace(`${response.url}`);
    } catch (error) {
      setMessage(error);
      console.log("Error in LoginFunction: ", error);
    }
  };
  return (
    <div>
      <div id="insta-login">
        <label htmlFor="insta-login"></label>
        <button id="insta-login" onClick={loginFunction} disabled={loading}>
          click here to connect your insta account
        </button>
      </div>
      {message ? (
        <div>
          <h3>{message}</h3>
        </div>
      ) : (
        <div>
          <h4>There is no message</h4>
        </div>
      )}
    </div>
  );
}

export default Dashboard;

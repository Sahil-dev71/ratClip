import React, { useEffect, useState } from "react";

function Dashboard() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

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

  const userData = async () => {
    try {
      const res = await fetch("api/user", {
        method: "GET",
      });

      const response = await res.json();
      if (!response.data) {
        setMessage(response.message);
        return;
      }
      const aaounts = response.data.instagramAccounts;
      setData(aaounts);
    } catch (error) {
      console.log("the error is in userData function :", error);
      setMessage("The Error is in UserData Function");
    }
  };
  useEffect(async () => {
    userData();
  }, []);
  return (
    <div>
      {/**
       * This section is for the Account details
       */}
      <div className="account-centre">
        {data.map((element) => {
          <AccountCard account={element} />;
        })}
        {Array.from({ length: 5 - data.length }).map((ele) => (
          <div id="insta-login">
            <label htmlFor="insta-login"></label>
            <button id="insta-login" onClick={loginFunction} disabled={loading}>
              click here to connect your insta account
            </button>
          </div>
        ))}
      </div>
      <div className="message">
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
    </div>
  );
}

{
  /**
  <div id="insta-login">
        <label htmlFor="insta-login"></label>
        <button id="insta-login" onClick={loginFunction} disabled={loading}>
          click here to connect your insta account
        </button>
      </div>
  */
}

export default Dashboard;

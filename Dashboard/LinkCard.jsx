import React, { useState } from "react";

function LinkCard({ instagramUserId }) {
  const [queued, setQueued] = useState(Array.from({ length: 10 }).fill(false));
  const [links, setLinks] = useState(Array.from({ length: 10 }).fill(""));
  const [message, setMessage] = useState(Array(10).fill(""));
  // const [limit,setLimit] = useState(0); This feature is for next updated version
  const handleChange = (index, value) => {
    // const oldLinks = [...links];
    // oldLinks[index] = value;
    // setLinks(oldLinks);
    setLinks((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };
  const submitSingleLinks = async (index) => {
    try {
      // if(limit===10){
      //   setQueued(Array(10).fill(true));
      //   return;
      // }
      const link = links[index];
      if (!link) {
        console.log(
          "LinkCard SubmitSingleLink function the link is not found.",
        );
        return;
      }
      const isURL = /^https?:\/\//i.test(link);
      if(!isURL){
        setMessage(prev=>{
          const updated = [...prev];
          updated[index] = "input a valid url";
          return updated;
        })
        return;
      }
      setQueued((prev) => {
        const updated = [...prev];
        updated[index] = true;
        return updated;
      });
      const res = await fetch("/api/post", {
        method: "POST",
        body: JSON.stringify({
          Links: [link],
          instagramId: instagramUserId,
        }),
      });

      const response = await res.json();
      setMessage((prev) => {
        const updated = [...prev];
        updated[index] = response.message;
        return updated;
      });
      if (response.error) {
        console.log(
          "The error is in the post route call in submitSingleLink :",
          response.message,
        );
        const error = response.error;
        console.log(error);
        return;
      }
    } catch (error) {
      console.log("The error is in submitSingleLink method ", error);
      return;
    } finally {
      setTimeout(() => {
        setMessage((prev) => {
          const updated = [...prev];
          updated[index] = "";
          return updated;
        });
      }, 90000);
      // setLimit((prev) => prev + 1);
      setQueued((prev) => {
        const updated = [...prev];
        updated[index] = false;
        return updated;
      });
      // const oldLinks = [...links];
      // oldLinks[index] = "";
      // setLinks(oldLinks);
      setLinks((prev) => {
        const updated = [...prev];
        updated[index] = "";
        return updated;
      });
    }
  };
  const submitAllLink = async (e) => {
    try {
      e.preventDefault();
      console.log("The Entire form data is : ", links);
      const allLinks = links;
      {/**
        check that each input is a valid url or not 
         */}
      const newArray = allLinks.filter((value) => {
        return /^https?:\/\//i.test(value)&&value !== "";
      });
      if (newArray.length === 0) {
        console.log("There is no link pasted in the field");
        return;
      }
      setQueued(Array(10).fill(true));
      console.log("Total links to submit is : ", newArray.length);
      const res = await fetch("/api/post", {
        method: "POST",
        body: JSON.stringify({
          Links: newArray,
          instagramId: instagramUserId,
        }),
      });
      const response = await res.json();
      setMessage(Array(10).fill(response.message));

      if (response.error) {
        console.log(
          "The error is in the post route call in submitSingleLink :",
          response.message,
        );
        console.log(response.error);
        return;
      }
    } catch (error) {
      console.log(
        "The error is in submitAllLink method of LinkCard method",
        error,
      );
      return;
    } finally {
      setTimeout(() => {
        setMessage(Array(10).fill(""));
      }, 90000);
      setLinks(Array(10).fill(""));
      setQueued(Array(10).fill(false));
    }
  };

  return (
    <div>
      <form onSubmit={submitAllLink}>
        {links.map((value, index) => (
          <div key={index} className="flex flex-col gap-2">
            <label
              htmlFor={`link-${index + 1}`}
              className="text-sm font-semibold"
            >
              Link {index + 1}
            </label>
            <input
              id={`link-${index + 1}`}
              className="border border-gray-300 rounded-md p-2"
              placeholder={`Enter Link ${index + 1}`}
              value={value}
              onChange={(e) => {
                handleChange(index, e.target.value);
              }}
              disabled={queued[index]}
            />
            {message[index] && <p>{message[index]}</p>}
            <button
              type="button"
              onClick={() => {
                submitSingleLinks(index);
              }}
              disabled={queued[index]}
            >
              {queued[index] ? "queued" : "submit"}
            </button>
          </div>
        ))}
        <button type="submit" disabled={queued.some((val) => val === false)}>
          Submit All
        </button>
      </form>
    </div>
  );
}

export default LinkCard;

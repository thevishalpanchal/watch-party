import "./App.css";
import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("https://watch-party-2r0x.onrender.com");

function App() {
  const [roomId, setRoomId] = useState("");
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [role, setRole] = useState("");
  const [users, setUsers] = useState([]);
  const [videoId, setVideoId] = useState("jNQXAC9IVRw");
  const [inputUrl, setInputUrl] = useState("");
  const [currentTime, setCurrentTime] = useState(0);
  const makeHost = (userId) => {
  socket.emit("assign_role", { roomId, userId });
};

  useEffect(() => {
    socket.on("play", () => setPlaying(true));
    socket.on("pause", () => setPlaying(false));

    socket.on("your_role", (role) => {
      setRole(role);
    });

    socket.on("user_list", (users) => {
      setUsers(users);
    });

    socket.on("change_video", (id) => {
      setVideoId(id);
    });

    socket.on("seek", (time) => {
  setCurrentTime(time);
});

socket.on("kicked", () => {
  alert("You were removed by host");
  setJoined(false);
});

socket.on("user_list", (users) => {
  setUsers(users);

  const me = users.find((u) => u.id === socket.id);
  if (me) setRole(me.role);
});

    return () => {
      socket.off("play");
      socket.off("pause");
      socket.off("your_role");
      socket.off("user_list");
      socket.off("change_video");
    };
  }, []);

  const joinRoom = () => {
    if (roomId && username) {
      socket.emit("join_room", { roomId, username });
      setJoined(true);
    }
  };

  const handlePlay = () => {
    setPlaying(true);
    socket.emit("play", roomId);
  };

  const handlePause = () => {
    setPlaying(false);
    socket.emit("pause", roomId);
  };

  const handleChangeVideo = () => {
    const id = inputUrl.split("v=")[1];
    setVideoId(id);
    socket.emit("change_video", { roomId, videoId: id });
  };

  const handleSeek = (time) => {
  setCurrentTime(time);
  socket.emit("seek", { roomId, time });
};

const removeUser = (userId) => {
  socket.emit("remove_participant", { roomId, userId });
};

  return (
    <div className="container">
      <div className="header-row">
  <h1 className="heading">🎬 Watch Party</h1>
  <h2 className="room-badge">Room: {roomId}</h2>
</div>

      {!joined ? (
        <div className="card">
          <h2>Join Watch Party</h2>

          <input
            placeholder="Enter Name"
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            placeholder="Enter Room ID"
            onChange={(e) => setRoomId(e.target.value)}
          />

          <button onClick={joinRoom}>Join Room</button>
        </div>
      ) : (
        <>
          <div className="top-bar">
  
</div>

          {/* Host video change */}
          {role === "host" && (
            <div className="video-input-row">
  <input
    placeholder="Paste YouTube URL"
    onChange={(e) => setInputUrl(e.target.value)}
  />
  <button onClick={handleChangeVideo}>Change Video</button>
</div>
          )}

          {/* Video */}
         <div className="main-layout">

  {/* LEFT SIDE - VIDEO */}
  <div className="video-section">
    <iframe
      width="100%"
      height="400"
      src={`https://www.youtube.com/embed/${videoId}?start=${currentTime}&autoplay=${playing ? 1 : 0}&mute=1`}
      title="YouTube video"
      frameBorder="0"
      allow="autoplay; encrypted-media"
      allowFullScreen
    ></iframe>

     {role === "host" && (
    <div style={{ marginTop: "10px" }}>
      <input
        type="range"
        min="0"
        max="60"
        onChange={(e) => handleSeek(e.target.value)}
      />
      </div>
  )}
  </div>

  {/* RIGHT SIDE - USERS */}
  <div className="user-section">
    <h3>👥 Users</h3>
   {users.map((user) => (
  <div key={user.id} style={{ marginBottom: "8px" }}>
    {user.username} ({user.role})

    {role === "host" && user.id !== socket.id && (
      <>
        {/* Make Host */}
        <button
          style={{ marginLeft: "5px", background: "green" }}
          onClick={() => makeHost(user.id)}
        >
          Make Host
        </button>

        {/* Remove */}
        <button
          style={{ marginLeft: "5px", background: "red", color: "white" }}
          onClick={() => removeUser(user.id)}
        >
          ❌
        </button>
      </>
    )}
  </div>
))}
  </div>

  

</div>

          {/* Controls */}
          <div style={{ marginTop: "20px" }}>
            {role === "host" ? (
              <>
                <button className="play-btn" onClick={handlePlay}>Play</button>
<button className="pause-btn" onClick={handlePause}>Pause</button>
              </>
            ) : (
              <p>Only host can control video</p>
            )}
          </div>

          
        </>
      )}
    </div>
  );
}

export default App;
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const rooms = {}; // store users

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // JOIN ROOM
  socket.on("join_room", ({ roomId, username }) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = [];
    }

    let role = "participant";

    if (rooms[roomId].length === 0) {
      role = "host";
    }

    const user = {
      id: socket.id,
      username,
      role,
    };

    rooms[roomId].push(user);

    socket.emit("your_role", role);
    io.to(roomId).emit("user_list", rooms[roomId]);

    console.log(`${username} joined as ${role}`);
  });

  // PLAY
  socket.on("play", (roomId) => {
    socket.to(roomId).emit("play");
  });

  // PAUSE
  socket.on("pause", (roomId) => {
    socket.to(roomId).emit("pause");
  });

  // CHANGE VIDEO
  socket.on("change_video", ({ roomId, videoId }) => {
    socket.to(roomId).emit("change_video", videoId);
  });

  // SEEK
  socket.on("seek", ({ roomId, time }) => {
    socket.to(roomId).emit("seek", time);
  });

  socket.on("remove_participant", ({ roomId, userId }) => {
  if (rooms[roomId]) {
    rooms[roomId] = rooms[roomId].filter(
      (user) => user.id !== userId
    );

    io.to(userId).emit("kicked"); // send event to removed user
    io.to(roomId).emit("user_list", rooms[roomId]);
  }
});

socket.on("assign_role", ({ roomId, userId }) => {
  if (rooms[roomId]) {
    rooms[roomId] = rooms[roomId].map((user) => ({
      ...user,
      role: user.id === userId ? "host" : "participant",
    }));

    io.to(roomId).emit("user_list", rooms[roomId]);
  }
});

  // DISCONNECT
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(5000, () => {
  console.log("Server running on port 5000");
});
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidV4 } from 'uuid';

function Home() {
  const navigate = useNavigate();

  const [roomId, setRoomId] = useState('');
  const [username, setUsername] = useState('');

  const createNewRoom = (e) => {
    e.preventDefault();

    const id = uuidV4();

    setRoomId(id);
  };

  const joinRoom = () => {
    if (!roomId || !username) {
      alert('ROOM ID & username is required');
      return;
    }

    navigate(`/editor/${roomId}`, {
      state: {
        username,
      },
    });
  };

  return (
    <div className="flex items-center justify-center h-screen bg-[#1c1e29] text-white">
      <div className="bg-[#282a36] p-8 rounded-xl w-[400px]">
        
        <h1 className="text-3xl font-bold mb-6 text-center">
          Sync Code
        </h1>

        <div className="flex flex-col gap-4">
          
          <input
            type="text"
            placeholder="ROOM ID"
            className="p-3 rounded bg-gray-200 text-black"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />

          <input
            type="text"
            placeholder="USERNAME"
            className="p-3 rounded bg-gray-200 text-black"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <button
            onClick={joinRoom}
            className="bg-green-500 hover:bg-green-600 p-3 rounded font-bold"
          >
            Join
          </button>

          <p className="text-center">
            Don’t have a room?{' '}
            <span
              onClick={createNewRoom}
              className="text-green-400 cursor-pointer"
            >
              Create New Room
            </span>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Home;
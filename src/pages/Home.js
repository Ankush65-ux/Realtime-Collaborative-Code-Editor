import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidV4 } from 'uuid';
import { Code2, Users, Sparkles } from 'lucide-react';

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
      alert('ROOM ID & Username required');
      return;
    }

    navigate(`/editor/${roomId}`, {
      state: {
        username,
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center overflow-hidden relative">

      {/* Background Blur */}
      <div className="absolute top-[-100px] left-[-100px] w-[350px] h-[350px] bg-purple-500/30 rounded-full blur-3xl"></div>

      <div className="absolute bottom-[-100px] right-[-100px] w-[350px] h-[350px] bg-cyan-500/30 rounded-full blur-3xl"></div>

      {/* Main Card */}
      <div className="relative z-10 w-[450px] bg-white/10 backdrop-blur-xl border border-white/10 shadow-2xl rounded-3xl p-8 text-white">

        {/* Logo */}
        <div className="flex items-center justify-center mb-6">

          <div className="bg-gradient-to-r from-cyan-400 to-blue-500 p-4 rounded-2xl shadow-lg">
            <Code2 size={40} />
          </div>

        </div>

        {/* Heading */}
        <h1 className="text-5xl font-black text-center mb-3 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
          Sync Code
        </h1>

        <p className="text-center text-slate-300 mb-8">
          Real-time collaborative coding platform
        </p>

        {/* Features */}
        <div className="grid grid-cols-3 gap-3 mb-8">

          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
            <Users className="mx-auto mb-2 text-cyan-400" size={20} />
            <p className="text-xs">Realtime</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
            <Sparkles className="mx-auto mb-2 text-purple-400" size={20} />
            <p className="text-xs">Compiler</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
            <Code2 className="mx-auto mb-2 text-blue-400" size={20} />
            <p className="text-xs">Chat</p>
          </div>

        </div>

        {/* Inputs */}
        <div className="space-y-5">

          <input
            type="text"
            placeholder="Enter Room ID"
            className="w-full bg-white/10 border border-white/10 text-white placeholder:text-slate-400 p-4 rounded-2xl outline-none focus:border-cyan-400 transition-all"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />

          <input
            type="text"
            placeholder="Enter Username"
            className="w-full bg-white/10 border border-white/10 text-white placeholder:text-slate-400 p-4 rounded-2xl outline-none focus:border-cyan-400 transition-all"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          {/* Join Button */}
          <button
            onClick={joinRoom}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:scale-[1.02] hover:shadow-cyan-500/40 transition-all duration-300 p-4 rounded-2xl font-bold text-lg shadow-lg"
          >
            Join Room
          </button>

        </div>

        {/* Create Room */}
        <p className="text-center text-slate-300 mt-8">
          Don’t have a room?{' '}

          <span
            onClick={createNewRoom}
            className="text-cyan-400 hover:text-cyan-300 cursor-pointer font-semibold"
          >
            Create New Room
          </span>
        </p>

      </div>

    </div>
  );
}

export default Home;

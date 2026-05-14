import React, { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import Client from "../components/Client";
import Editor from "../components/Editor";
import FilePreview from "../components/FilePreview";
import ChatPanel from "../components/ChatPanel";
import API from "../api";

import { language, cmtheme } from "../../src/atoms";
import { useRecoilState } from "recoil";

import ACTIONS from "../actions/Actions";
import { initSocket } from "../socket";

import {
  useLocation,
  useNavigate,
  Navigate,
  useParams,
} from "react-router-dom";

const EditorPage = () => {
  const [lang, setLang] = useRecoilState(language);
  const [them, setThem] = useRecoilState(cmtheme);

  const [clients, setClients] = useState([]);
  const [output, setOutput] = useState("");
const [loading, setLoading] = useState(false);

  const socketRef = useRef(null);
  const codeRef = useRef(null);

  const location = useLocation();
  const { roomId } = useParams();
  const reactNavigator = useNavigate();

  const [filePreview, setFilePreview] = useState(false);
  const [fileContent, setFileContent] = useState("");

  const fileInputRef = useRef(null);
  const editorInstanceRef = useRef(null);

  useEffect(() => {
    const init = async () => {
      socketRef.current = await initSocket();

      socketRef.current.on("connect_error", (err) => handleErrors(err));

      socketRef.current.on("connect_failed", (err) => handleErrors(err));

      function handleErrors(e) {
        console.log("socket error", e);

        toast.error("Socket connection failed, try again later.");

        reactNavigator("/");
      }

      socketRef.current.emit(ACTIONS.JOIN, {
        roomId,
        username: location.state?.username,
      });

      socketRef.current.on(
        ACTIONS.JOINED,
        ({ clients, username, socketId }) => {
          if (username !== location.state?.username) {
            toast.success(`${username} joined the room.`);
          }

          setClients(clients);

          socketRef.current.emit(ACTIONS.SYNC_CODE, {
            code: codeRef.current,
            socketId,
          });
        }
      );

      socketRef.current.on(
        ACTIONS.DISCONNECTED,
        ({ socketId, username }) => {
          toast.success(`${username} left the room.`);

          setClients((prev) => {
            return prev.filter(
              (client) => client.socketId !== socketId
            );
          });
        }
      );
    };

    init();

    return () => {
  if (socketRef.current) {
    socketRef.current.off(ACTIONS.JOINED);
    socketRef.current.off(ACTIONS.DISCONNECTED);
    socketRef.current.disconnect();
  }
};
  }, []);

  async function copyRoomId() {
    try {
      await navigator.clipboard.writeText(roomId);

      toast.success("Room ID copied");
    } catch (err) {
      toast.error("Could not copy Room ID");
    }
  }

  function leaveRoom() {
    reactNavigator("/");
  }
async function runCode() {

  try {

    setLoading(true);

    let language_id = 63;

    // Python
    if (lang === "python") {
      language_id = 71;
    }

    // C++
    if (lang === "clike") {
      language_id = 54;
    }

    // Create submission
    const submission = await API.post(
      "/submissions?base64_encoded=false&wait=false",
      {
        source_code: codeRef.current,
        language_id: language_id,
      }
    );

    const token = submission.data.token;

    // Wait a little for execution
    await new Promise((resolve) =>
      setTimeout(resolve, 2000)
    );

    // Get result
    const result = await API.get(
      `/submissions/${token}?base64_encoded=false`
    );

    console.log(result.data);

    setOutput(
      result.data.stdout ||
      result.data.stderr ||
      result.data.compile_output ||
      "No Output"
    );

  } catch (error) {

    console.log(error);

    setOutput(
      error.response?.data?.error ||
      error.message ||
      "Error running code"
    );

  } finally {

    setLoading(false);
  }
}

  if (!location.state) {
    return <Navigate to="/" />;
  }

  function handleFileUpload(event) {
    const file = event.target.files[0];

    if (file) {
      const reader = new FileReader();

      reader.onload = function (e) {
        const fileContent = e.target.result;

        setFileContent(fileContent);

        setFilePreview(true);
      };

      reader.readAsText(file);
    }
  }

  const resetFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const updateEditorCode = (newCode) => {
    editorInstanceRef.current?.setCode(newCode);

    codeRef.current = newCode;

    socketRef.current.emit(ACTIONS.CODE_CHANGE, {
      roomId,
      code: newCode,
    });
  };

  const handleAppendCode = () => {
    const currentCode = codeRef.current || "";

    const appendedCode = currentCode
      ? `${currentCode}\n\n${fileContent}`
      : fileContent;

    updateEditorCode(appendedCode);

    setFilePreview(false);

    resetFileInput();
  };

  const handleReplaceCode = () => {
    updateEditorCode(fileContent);

    setFilePreview(false);

    resetFileInput();
  };

  return (
    <div className="flex h-screen bg-[#0f172a] text-white">

      {/* LEFT SIDEBAR */}
      <div className="w-[260px] bg-slate-900 p-4 flex flex-col border-r border-slate-700">

        <div className="mb-6">
          <img
            className="h-10"
            src="/logo.png"
            alt="logo"
          />
        </div>

        <h2 className="text-xl font-bold mb-4">
          Connected Users
        </h2>

        <div className="flex flex-wrap gap-4 mb-6">
          {clients.map((client) => (
            <Client
              key={client.socketId}
              username={client.username}
            />
          ))}
        </div>

        <input
          type="file"
          accept=".js,.py,.java,.cpp,.c,.txt,.html,.css"
          style={{ display: "none" }}
          id="fileUpload"
          onChange={handleFileUpload}
          ref={fileInputRef}
        />

        <button
          className="bg-blue-500 hover:bg-blue-600 p-3 rounded-lg mb-4"
          onClick={() =>
            document.getElementById("fileUpload").click()
          }
        >
          Upload File
        </button>

        {filePreview && (
          <FilePreview
            setFilePreview={setFilePreview}
            fileContent={fileContent}
            resetFileInput={resetFileInput}
            onAppend={handleAppendCode}
            onReplace={handleReplaceCode}
          />
        )}

        <label className="mb-4">
          <p className="mb-2">Select Language</p>

          <select
            value={lang}
            onChange={(e) => {
              setLang(e.target.value);
              window.location.reload();
            }}
            className="w-full p-2 rounded bg-slate-800"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="clike">C / C++ / Java</option>
            <option value="htmlmixed">HTML</option>
            <option value="css">CSS</option>
          </select>
        </label>

        <label className="mb-6">
          <p className="mb-2">Select Theme</p>

          <select
            value={them}
            onChange={(e) => {
              setThem(e.target.value);
            }}
            className="w-full p-2 rounded bg-slate-800"
          >
            <option value="material">material</option>
            <option value="dracula">dracula</option>
            <option value="monokai">monokai</option>
            <option value="eclipse">eclipse</option>
            <option value="night">night</option>
          </select>
        </label>
        <button
  className="bg-purple-500 hover:bg-purple-600 p-3 rounded-lg mb-3"
  onClick={runCode}
>
  {loading ? "Running..." : "Run Code"}
</button>

        <button
          className="bg-green-500 hover:bg-green-600 p-3 rounded-lg mb-3"
          onClick={copyRoomId}
        >
          Copy ROOM ID
        </button>

        <button
          className="bg-red-500 hover:bg-red-600 p-3 rounded-lg"
          onClick={leaveRoom}
        >
          Leave Room
        </button>
      </div>

      {/* EDITOR */}
     <div className="flex-1 flex flex-col">

  <div className="flex-1 overflow-hidden">
    <Editor
      ref={editorInstanceRef}
      socketRef={socketRef}
      roomId={roomId}
      onCodeChange={(code) => {
        codeRef.current = code;
      }}
    />
  </div>

  <div className="h-[200px] bg-black text-green-400 p-4 overflow-auto border-t border-slate-700">

    <h2 className="text-white mb-2 font-bold">
      Output
    </h2>

    <pre>{output}</pre>

  </div>

</div>

      {/* CHAT PANEL */}
      <ChatPanel
        socketRef={socketRef}
        roomId={roomId}
        username={location.state?.username}
      />

    </div>
  );
};

export default EditorPage;
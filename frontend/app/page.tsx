"use client";

import { useState, useEffect } from "react";

export default function Home() {
  const [code, setCode] = useState("int x = 100 ;\nint y = 50 ;\nint * p = & x ;");
  const [systemState, setSystemState] = useState<any>(null);
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [aiExplanation, setAiExplanation] = useState<string>("");
  const [isThinking, setIsThinking] = useState(false);
  
  // NEW: State to manage sidebar navigation
  const [activeTab, setActiveTab] = useState<"simulation" | "memoryMap">("simulation");

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:3001");
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log("New System State:", data);
      setSystemState(data);
    };
    setSocket(ws);
    return () => ws.close();
  }, []);

  const runCode = () => {
    if (socket?.readyState === WebSocket.OPEN) {
      setAiExplanation("");
      socket.send(code);
    }
  };

  const askAITutor = async () => {
    if (!systemState) return;
    setIsThinking(true);
    try {
      const response = await fetch("http://localhost:3001/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, memoryState: systemState.memory })
      });
      const data = await response.json();
      setAiExplanation(data.explanation);
    } catch (e) {
      setAiExplanation("Error connecting to AI.");
    }
    setIsThinking(false);
  };

  return (
    <main className="flex h-screen overflow-hidden bg-[#13131b] text-[#e4e1ed] font-sans">
      
      {/* FIX: Direct style injection to guarantee Material Symbols load */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0');
        .material-symbols-outlined {
          font-family: 'Material Symbols Outlined';
          font-weight: normal;
          font-style: normal;
          font-size: 24px;
          line-height: 1;
          letter-spacing: normal;
          text-transform: none;
          display: inline-block;
          white-space: nowrap;
          word-wrap: normal;
          direction: ltr;
          -webkit-font-feature-settings: 'liga';
          -webkit-font-smoothing: antialiased;
        }
      `}} />

      {/* LEFT SIDEBAR */}
      <aside className="flex flex-col h-full py-6 px-2 gap-6 bg-[#1f1f27] border-r border-[#464554] w-64 shrink-0">
        <div className="px-2">
          <h1 className="text-3xl font-bold text-[#c0c1ff] tracking-tight">ArchTutor</h1>
          <p className="text-[#c7c4d7] text-sm">Kernel Engine</p>
        </div>
        
        {/* Only show execute button if on Simulation tab */}
        {activeTab === "simulation" && (
          <button 
            onClick={runCode}
            className="mx-2 mt-4 bg-[#8083ff] text-[#0d0096] rounded-lg p-3 font-semibold text-sm flex items-center justify-center gap-2 shadow-sm hover:opacity-90 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">play_arrow</span>
            Execute Pipeline
          </button>
        )}

        {/* FIX: Interactive Navigation Tabs */}
        <nav className="flex flex-col gap-2 mt-2 px-2">
          <button 
            onClick={() => setActiveTab("simulation")}
            className={`flex items-center gap-4 rounded-lg p-3 transition-all duration-150 w-full ${
              activeTab === "simulation" 
                ? "bg-[#8083ff] text-[#0d0096]" 
                : "text-[#c7c4d7] hover:bg-[#34343d]"
            }`}
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === "simulation" ? "'FILL' 1" : "'FILL' 0" }}>memory</span>
            <span className="font-semibold text-sm">Simulation</span>
          </button>

          <button 
            onClick={() => setActiveTab("memoryMap")}
            className={`flex items-center gap-4 rounded-lg p-3 transition-all duration-150 w-full ${
              activeTab === "memoryMap" 
                ? "bg-[#8083ff] text-[#0d0096]" 
                : "text-[#c7c4d7] hover:bg-[#34343d]"
            }`}
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === "memoryMap" ? "'FILL' 1" : "'FILL' 0" }}>grid_view</span>
            <span className="font-semibold text-sm">Memory Map</span>
          </button>
        </nav>
      </aside>

      {/* MAIN CANVAS */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* HEADER */}
        <header className="flex justify-between items-center w-full px-8 h-16 bg-[#13131b] border-b border-[#464554] shrink-0">
          <div className="flex items-center gap-10">
            <span className="text-2xl font-bold text-[#c0c1ff] tracking-tight">System Visualizer v1.0</span>
          </div>
          <div className="flex items-center gap-4 text-[#c7c4d7]">
            <button className="hover:text-[#c0c1ff] transition-all"><span className="material-symbols-outlined">settings</span></button>
            <button className="hover:text-[#c0c1ff] transition-all"><span className="material-symbols-outlined">help_outline</span></button>
          </div>
        </header>

        {/* CPU METRICS RIBBON (Always visible) */}
        <section className="grid grid-cols-5 gap-6 px-8 py-6 bg-[#0d0d15] shrink-0 border-b border-[#464554]">
          {systemState?.cpu ? Object.entries(systemState.cpu).map(([reg, val]: any) => (
            <div key={reg} className="bg-[#1f1f27] p-4 rounded-xl border border-[#464554] flex flex-col gap-2 shadow-sm">
              <div className="flex justify-between items-center text-[#c7c4d7]">
                <span className="text-xs uppercase tracking-wider font-semibold">Register {reg}</span>
                <span className="material-symbols-outlined text-[#ffb783] text-[18px]">memory</span>
              </div>
              <div className="text-2xl font-bold text-[#e4e1ed] font-mono">
                {reg === "PC" ? `0x${val.toString(16).toUpperCase()}` : val}
              </div>
            </div>
          )) : (
            <div className="col-span-5 text-[#c7c4d7] text-sm flex items-center justify-center py-4">
              CPU Idle. Execute code to view registers...
            </div>
          )}
        </section>

        {/* DYNAMIC CONTENT SWITCHER */}
        {activeTab === "simulation" ? (
          <>
            {/* STAGE: Editor & AI Logs */}
            <section className="flex-1 overflow-hidden p-8 flex gap-6">
              <div className="flex-1 bg-[#1b1b23] rounded-xl border border-[#464554] overflow-hidden flex flex-col relative shadow-md">
                <div className="flex justify-between items-center p-4 bg-[#292932] border-b border-[#464554]">
                  <h3 className="text-lg font-semibold text-[#e4e1ed] flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#c0c1ff]">code</span>
                    Source Editor
                  </h3>
                </div>
                <div className="flex-1 p-4">
                  <textarea 
                      className="w-full h-full bg-transparent text-[#e4e1ed] outline-none resize-none font-mono text-sm leading-relaxed" 
                      value={code} 
                      onChange={(e) => setCode(e.target.value)} 
                      spellCheck="false" 
                  />
                </div>
              </div>

              {/* AI TUTOR & LOGS PANEL */}
              <aside className="w-[380px] flex flex-col gap-6">
                <div className="bg-[#1f1f27] p-5 rounded-xl border border-[#464554] shadow-md">
                  <h3 className="text-lg font-semibold mb-4 text-[#e4e1ed]">AI Analysis</h3>
                  <p className="text-sm text-[#c7c4d7] mb-4">Request an AI breakdown of the current memory stack and CPU state.</p>
                  <button 
                    onClick={askAITutor} 
                    disabled={!systemState || isThinking} 
                    className="w-full bg-[#c0c1ff] hover:bg-[#8083ff] text-[#1000a9] font-semibold py-2.5 rounded-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex justify-center items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[20px]">smart_toy</span>
                    {isThinking ? "Analyzing..." : "Explain State"}
                  </button>
                </div>

                <div className="bg-[#292932] p-5 rounded-xl border border-[#464554] flex-1 overflow-hidden flex flex-col shadow-md">
                  <h4 className="font-semibold text-[#c0c1ff] mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm">terminal</span>
                    Execution Logs
                  </h4>
                  <div className="flex-1 font-mono text-sm text-[#c7c4d7] overflow-y-auto p-2 bg-[#1b1b23] rounded border border-[#464554]">
                    {aiExplanation ? (
                      <p className="text-[#ffb783] leading-relaxed whitespace-pre-wrap">{aiExplanation}</p>
                    ) : (
                      <p className="text-[#c7c4d7] italic opacity-50">Awaiting AI input...</p>
                    )}
                  </div>
                </div>
              </aside>
            </section>

            {/* SYSTEM RAM LIST */}
            <section className="px-8 pb-8 shrink-0">
              <div className="bg-[#1f1f27] border border-[#464554] rounded-xl overflow-hidden shadow-md">
                <div className="bg-[#292932] border-b border-[#464554] p-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#ffb4ab]">database</span>
                    <h3 className="font-semibold text-[#e4e1ed]">System RAM (Stack)</h3>
                </div>
                <div className="max-h-64 overflow-y-auto">
                    <table className="w-full text-left text-sm">
                    <thead className="bg-[#1b1b23] text-[#c7c4d7] border-b border-[#464554] sticky top-0">
                        <tr>
                        <th className="p-3 font-semibold pl-6">Address</th>
                        <th className="p-3 font-semibold">Label/Variable</th>
                        <th className="p-3 font-semibold">Value</th>
                        <th className="p-3 font-semibold">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#464554]">
                        {systemState?.memory?.cells?.length > 0 ? systemState.memory.cells.map((cell: any, index: number) => (
                        <tr key={index} className="hover:bg-[#34343d] transition-colors">
                            <td className="p-3 pl-6 font-mono text-[#bec6e0]">
                                0x{cell.address.toString(16).toUpperCase()}
                            </td>
                            <td className="p-3 font-semibold text-[#e4e1ed]">{cell.label}</td>
                            <td className="p-3 font-mono text-[#ffb783]">
                                {cell.value > 1000 ? `0x${cell.value.toString(16).toUpperCase()}` : cell.value}
                            </td>
                            <td className="p-3">
                                <span className="px-2 py-1 bg-[#8083ff]/20 text-[#c0c1ff] border border-[#8083ff]/30 rounded-full text-[10px] uppercase font-bold">Allocated</span>
                            </td>
                        </tr>
                        )) : (
                        <tr>
                            <td colSpan={4} className="p-6 text-center text-[#c7c4d7] italic">
                                Memory map is empty. Execute pipeline to allocate variables.
                            </td>
                        </tr>
                        )}
                    </tbody>
                    </table>
                </div>
              </div>
            </section>
          </>
        ) : (
          /* MEMORY MAP TAB - LINKED TO REAL DATA */
          <section className="flex-1 overflow-hidden p-8 flex flex-col gap-6">
            <div className="flex-1 bg-[#1b1b23] rounded-xl border border-[#464554] p-6 flex flex-col shadow-md">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-[#e4e1ed] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#c0c1ff]">grid_on</span>
                  Physical Memory Visualization
                </h3>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2 text-sm text-[#c7c4d7]">
                    <div className="w-3 h-3 rounded-sm bg-[#34343d] border border-[#464554]"></div> Free
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[#c7c4d7]">
                    <div className="w-3 h-3 rounded-sm bg-[#8083ff] border border-[#c0c1ff]"></div> Allocated
                  </div>
                </div>
              </div>
              
              {/* Dynamic Grid: Linked to systemState */}
              <div className="grid grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-3 overflow-y-auto pr-2 pb-2">
                {Array.from({ length: 96 }).map((_, i) => {
                  // We map each block to a 4-byte segment starting from 0x100
                  const blockAddress = 0x0100 + (i * 4); 
                  
                  // Find if any real variable in our C++ engine lives at this address
                  const cell = systemState?.memory?.cells?.find((c: any) => c.address === blockAddress);
                  
                  return (
                    <div 
                      key={i} 
                      className={`aspect-square rounded-lg border flex flex-col items-center justify-center p-1 transition-all hover:scale-110 hover:z-10 cursor-help ${
                        cell 
                        ? "bg-[#8083ff] border-[#c0c1ff] shadow-[0_0_15px_rgba(128,131,255,0.4)]" 
                        : "bg-[#34343d] border-[#464554] opacity-40"
                      }`}
                      title={cell ? `Variable: ${cell.label}\nValue: ${cell.value}` : `Address: 0x${blockAddress.toString(16).toUpperCase()}`}
                    >
                      <span className={`text-[9px] font-mono ${cell ? "text-[#0d0096] font-bold" : "text-[#908fa0]"}`}>
                        {blockAddress.toString(16).toUpperCase()}
                      </span>
                      {cell && (
                        <span className="text-[10px] font-bold text-[#0d0096] truncate w-full text-center">
                          {cell.label}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-6 p-4 bg-[#0d0d15] rounded-lg border border-[#464554]">
                <p className="text-xs text-[#c7c4d7] italic">
                  * Each block represents 4 bytes of simulated RAM. Hover over allocated blocks to see variable metadata.
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
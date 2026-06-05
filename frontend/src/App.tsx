import React, { useState } from 'react';
import { 
  Search, 
  Library, 
  Filter, 
  Database, 
  Download, 
  Ship, 
  Globe, 
  Briefcase, 
  CheckCircle2,
  Menu,
  X,
  Loader2,
  Mail,
  MapPin,
  Building2,
  Save,
  ExternalLink
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/leads';

// Hardcoded Tiers and Categories
const GEOGRAPHIC_TIERS = {
  'Tier 1': ["Greece", "Singapore", "United Arab Emirates", "China", "Netherlands", "Germany", "Norway", "Japan", "South Korea"],
  'Tier 2': ["Malaysia", "Turkey", "Cyprus", "India", "Vietnam", "United Kingdom", "Denmark", "Belgium", "Italy", "France", "Spain"],
  'Tier 3': ["Iceland", "Poland", "Croatia", "Romania", "Bulgaria", "Malta", "Portugal", "Taiwan", "Indonesia", "Thailand", "Philippines", "Saudi Arabia", "Qatar", "Oman", "Kuwait"]
};

const INDUSTRY_CATEGORIES = {
  'Category 1 (Operations)': ["Ship Owners", "Ship Management", "Tanker Operators", "Bulk Carrier", "Offshore Operators"],
  'Category 2 (Technical)': ["Marine Automation", "Navigation", "Engine Spare Parts", "Ship Repair", "Marine Electrical", "Shipyard", "Drydock"]
};

function App() {
  const [activeTab, setActiveTab] = useState<'discovery' | 'library'>('discovery');
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const queryClient = useQueryClient();

  // Queries & Mutations
  const { data: discoveryData, isLoading: isSearching, refetch: searchDiscovery } = useQuery({
    queryKey: ['discovery', selectedTier, selectedCategory],
    queryFn: async () => {
      const { data } = await axios.post(`${API_BASE_URL}/search`, {
        tier: selectedTier,
        category: selectedCategory
      });
      return data;
    },
    enabled: false // Only manual search
  });

  const { data: libraryLeads, isLoading: isLoadingLibrary } = useQuery({
    queryKey: ['library'],
    queryFn: async () => {
      const { data } = await axios.get(`${API_BASE_URL}/library`);
      return data;
    },
    enabled: activeTab === 'library'
  });

  const saveMutation = useMutation({
    mutationFn: async (lead: any) => {
      const { data } = await axios.post(`${API_BASE_URL}/save`, {
        ...lead,
        tier: selectedTier,
        category: selectedCategory
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    }
  });

  const handleExport = () => {
    window.open(`${API_BASE_URL}/export`, '_blank');
  };

  return (
    <div className="flex h-screen w-full bg-marine-dark text-slate-200 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} transition-all duration-300 bg-slate-900 border-r border-slate-800 flex flex-col z-20`}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-marine-blue p-2 rounded-lg">
            <Ship className="w-6 h-6 text-white" />
          </div>
          {isSidebarOpen && <span className="font-bold text-lg tracking-tight text-white">SM MARINE™</span>}
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveTab('discovery')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'discovery' ? 'bg-marine-blue shadow-lg shadow-marine-blue/20 text-white' : 'hover:bg-slate-800 text-slate-400'}`}
          >
            <Search className="w-5 h-5" />
            {isSidebarOpen && <span className="font-medium">Discovery</span>}
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'library' ? 'bg-marine-blue shadow-lg shadow-marine-blue/20 text-white' : 'hover:bg-slate-800 text-slate-400'}`}
          >
            <Library className="w-5 h-5" />
            {isSidebarOpen && <span className="font-medium">Lead Library</span>}
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800 text-slate-500 transition-colors"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            {isSidebarOpen && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="h-20 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-slate-800 rounded-lg border border-slate-700">
              {activeTab === 'discovery' ? <Globe className="w-5 h-5 text-marine-light" /> : <Database className="w-5 h-5 text-marine-light" />}
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                {activeTab === 'discovery' ? 'Lead Discovery Engine' : 'Saved Lead Library'}
              </h1>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">SM Marine Service™ Protocol</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-full text-xs font-mono shadow-inner">
              <span className="text-slate-500 mr-2">APOLLO_STATUS:</span>
              <span className="text-emerald-400 flex items-center gap-1 inline-flex">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> ONLINE
              </span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Filter Panel (Only Discovery) */}
          {activeTab === 'discovery' && (
            <aside className="w-80 bg-slate-900/30 border-r border-slate-800 p-6 overflow-y-auto custom-scrollbar flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2 text-marine-light">
                  <Filter className="w-4 h-4" />
                  <h2 className="font-bold uppercase tracking-wider text-xs">Search Matrix</h2>
                </div>
                <button 
                  onClick={() => {setSelectedTier(null); setSelectedCategory(null);}}
                  className="text-[10px] text-slate-500 hover:text-white uppercase font-bold tracking-tighter"
                >
                  Reset
                </button>
              </div>

              <div className="space-y-8 flex-1">
                {/* Geographic Tiers */}
                <section>
                  <label className="block text-slate-500 text-[10px] font-black uppercase mb-4 tracking-[0.2em]">Geographic Tiers</label>
                  <div className="space-y-3">
                    {Object.keys(GEOGRAPHIC_TIERS).map((tier) => (
                      <button
                        key={tier}
                        onClick={() => setSelectedTier(selectedTier === tier ? null : tier)}
                        className={`w-full text-left p-4 rounded-xl border transition-all relative overflow-hidden group ${
                          selectedTier === tier 
                          ? 'bg-marine-blue/10 border-marine-blue text-white shadow-lg shadow-marine-blue/5' 
                          : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1 relative z-10">
                          <span className="font-bold text-sm tracking-tight">{tier}</span>
                          {selectedTier === tier && <CheckCircle2 className="w-4 h-4 text-marine-light" />}
                        </div>
                        <p className="text-[10px] leading-relaxed opacity-40 font-medium relative z-10">
                          {GEOGRAPHIC_TIERS[tier as keyof typeof GEOGRAPHIC_TIERS].slice(0, 4).join(', ')}...
                        </p>
                        {selectedTier === tier && <div className="absolute top-0 right-0 w-16 h-16 bg-marine-blue/10 blur-2xl rounded-full -mr-8 -mt-8"></div>}
                      </button>
                    ))}
                  </div>
                </section>

                {/* Industry Categories */}
                <section>
                  <label className="block text-slate-500 text-[10px] font-black uppercase mb-4 tracking-[0.2em]">Industry Clusters</label>
                  <div className="space-y-3">
                    {Object.keys(INDUSTRY_CATEGORIES).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                        className={`w-full text-left p-4 rounded-xl border transition-all relative overflow-hidden group ${
                          selectedCategory === cat 
                          ? 'bg-marine-blue/10 border-marine-blue text-white shadow-lg shadow-marine-blue/5' 
                          : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1 relative z-10">
                          <span className="font-bold text-sm tracking-tight leading-tight">{cat}</span>
                          {selectedCategory === cat && <CheckCircle2 className="w-4 h-4 text-marine-light" />}
                        </div>
                        <p className="text-[10px] leading-relaxed opacity-40 font-medium relative z-10">
                          {INDUSTRY_CATEGORIES[cat as keyof typeof INDUSTRY_CATEGORIES].slice(0, 3).join(', ')}...
                        </p>
                        {selectedCategory === cat && <div className="absolute top-0 right-0 w-16 h-16 bg-marine-blue/10 blur-2xl rounded-full -mr-8 -mt-8"></div>}
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              <button 
                onClick={() => searchDiscovery()}
                disabled={isSearching || (!selectedTier && !selectedCategory)}
                className="w-full mt-6 bg-marine-blue hover:bg-blue-600 disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold py-4 rounded-xl shadow-xl shadow-marine-blue/20 transition-all flex items-center justify-center gap-3 group"
              >
                {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5 group-hover:scale-110 transition-transform" />}
                Execute Search
              </button>
            </aside>
          )}

          {/* Results Table Area */}
          <section className="flex-1 p-8 overflow-y-auto bg-slate-950/30 custom-scrollbar">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-xl font-bold text-white tracking-tight">
                  {activeTab === 'discovery' ? 'Available Prospects' : 'Verified Lead Library'}
                </h3>
                <p className="text-sm text-slate-500">
                  {activeTab === 'discovery' 
                    ? `Live data from Apollo Search Index` 
                    : `Cold stored leads with full contact intelligence`}
                </p>
              </div>
              
              <div className="flex gap-4">
                <div className="bg-slate-900 border border-slate-800 px-5 py-2.5 rounded-xl flex items-center gap-3">
                  <span className="text-slate-500 text-xs font-bold uppercase tracking-tighter">Capacity Index</span>
                  <span className="text-white font-mono text-lg font-bold">
                    {activeTab === 'discovery' ? discoveryData?.total_entries || 0 : libraryLeads?.length || 0}
                  </span>
                </div>
                {activeTab === 'library' && (
                  <button 
                    onClick={handleExport}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 rounded-xl text-sm font-bold shadow-lg shadow-emerald-900/20 transition-all flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Export CSV
                  </button>
                )}
              </div>
            </div>

            {/* Content Table */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/60 border-b border-slate-800">
                    <th className="p-5 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Contact</th>
                    <th className="p-5 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Organization</th>
                    <th className="p-5 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Geographic Hub</th>
                    <th className="p-5 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {activeTab === 'discovery' && discoveryData?.leads.map((lead: any) => (
                    <tr key={lead.apollo_id} className="hover:bg-slate-800/30 transition-colors group">
                      <td className="p-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-100">{lead.name}</span>
                          <span className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                            <Briefcase className="w-3 h-3" /> {lead.title}
                          </span>
                        </div>
                      </td>
                      <td className="p-5">
                        <div className="flex items-center gap-2 text-slate-300">
                          <Building2 className="w-4 h-4 text-slate-500" />
                          <span className="text-sm font-medium">{lead.company}</span>
                        </div>
                      </td>
                      <td className="p-5">
                        <div className="flex items-center gap-2 text-slate-400">
                          <MapPin className="w-4 h-4 text-slate-600" />
                          <span className="text-xs">{lead.location}</span>
                        </div>
                      </td>
                      <td className="p-5 text-center">
                        <button 
                          onClick={() => saveMutation.mutate(lead)}
                          disabled={saveMutation.isPending}
                          className="p-2.5 bg-marine-blue/10 hover:bg-marine-blue text-marine-light hover:text-white rounded-xl transition-all border border-marine-blue/20"
                          title="Verify & Save to Library"
                        >
                          {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        </button>
                      </td>
                    </tr>
                  ))}

                  {activeTab === 'library' && libraryLeads?.map((lead: any) => (
                    <tr key={lead._id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-100">{lead.name}</span>
                          <span className="text-xs text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                            <Briefcase className="w-3 h-3" /> {lead.title}
                          </span>
                        </div>
                      </td>
                      <td className="p-5">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2 text-slate-300">
                            <Building2 className="w-4 h-4 text-slate-500" />
                            <span className="text-sm font-medium">{lead.company}</span>
                          </div>
                          <div className="flex items-center gap-2 text-marine-light bg-marine-blue/10 px-2 py-1 rounded-lg border border-marine-blue/20 w-fit">
                            <Mail className="w-3 h-3" />
                            <span className="text-[10px] font-bold font-mono">{lead.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-5">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-slate-400">
                            <MapPin className="w-4 h-4 text-slate-600" />
                            <span className="text-xs">{lead.location}</span>
                          </div>
                          <span className="text-[9px] text-slate-600 uppercase font-black tracking-tighter">
                            {lead.tier} | {lead.category?.split(' ')[0]}
                          </span>
                        </div>
                      </td>
                      <td className="p-5 text-center">
                        <a 
                          href={`https://app.apollo.io/#/people/${lead.apollo_id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl transition-all border border-slate-700"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Empty / Loading State */}
              {((activeTab === 'discovery' && !discoveryData) || (activeTab === 'library' && libraryLeads?.length === 0)) && (
                <div className="h-96 flex flex-col items-center justify-center text-slate-600">
                  {isSearching || isLoadingLibrary ? (
                    <Loader2 className="w-12 h-12 mb-4 animate-spin opacity-20 text-marine-light" />
                  ) : (
                    <Briefcase className="w-12 h-12 mb-4 opacity-10" />
                  )}
                  <p className="text-sm font-bold uppercase tracking-[0.2em] opacity-30">
                    {isSearching || isLoadingLibrary ? 'Processing Protocol...' : 'System Idle - Awaiting Parameters'}
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, collection, query, orderBy, getDocs, limit } from 'firebase/firestore';
import { db } from '../../firebase';
import { fetchPrinters, testPrint, sendToPrinter } from '../../utils/printNode';
import toast from 'react-hot-toast';

export default function PrinterConfig() {
  const [config, setConfig] = useState({ printNodeApiKey: '', printerId: '', printerName: '', enabled: false });
  const [printers, setPrinters] = useState([]);
  const [printJobs, setPrintJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingPrinters, setLoadingPrinters] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchConfig();
    fetchPrintJobs();
  }, []);

  async function fetchConfig() {
    try {
      const snap = await getDoc(doc(db, 'printerConfig', 'default'));
      if (snap.exists()) {
        setConfig(snap.data());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchPrintJobs() {
    try {
      const q = query(collection(db, 'printJobs'), orderBy('timestamp', 'desc'), limit(50));
      const snap = await getDocs(q);
      setPrintJobs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error('Failed to load print jobs:', err);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      await setDoc(doc(db, 'printerConfig', 'default'), config);
      toast.success('Printer configuration saved!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to save configuration');
    } finally {
      setSaving(false);
    }
  }

  async function handleFetchPrinters() {
    if (!config.printNodeApiKey) {
      toast.error('Enter a PrintNode API key first');
      return;
    }
    setLoadingPrinters(true);
    try {
      const result = await fetchPrinters(config.printNodeApiKey);
      if (result.success) {
        setPrinters(result.printers);
        if (result.printers.length === 0) {
          toast('No printers found. Make sure PrintNode client is installed and a printer is connected.');
        } else {
          toast.success(`Found ${result.printers.length} printer(s)`);
        }
      } else {
        toast.error(result.error || 'Failed to fetch printers');
      }
    } catch {
      toast.error('Failed to connect to PrintNode');
    } finally {
      setLoadingPrinters(false);
    }
  }

  async function handleTestPrint() {
    if (!config.printNodeApiKey || !config.printerId) {
      toast.error('Configure API key and select a printer first');
      return;
    }
    try {
      const result = await testPrint(config.printNodeApiKey, config.printerId);
      if (result.success) {
        toast.success('Test print sent! Check your printer.');
      } else {
        toast.error(result.error || 'Test print failed');
      }
    } catch {
      toast.error('Failed to send test print');
    }
  }

  const statusIcon = {
    sent: '✅',
    failed: '❌',
    pending: '⏳',
    retrying: '🔄',
  };

  return (
    <div>
      <h1 className="section-title mb-8">Printer Configuration</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Configuration */}
        <div>
          <div className="card p-6 mb-6">
            <h2 className="font-display text-xl font-bold mb-4">PrintNode Settings</h2>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">PrintNode API Key</label>
                  <input
                    type="password"
                    className="input-field"
                    value={config.printNodeApiKey}
                    onChange={(e) => setConfig((c) => ({ ...c, printNodeApiKey: e.target.value }))}
                    placeholder="Your PrintNode API key"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Get your API key from{' '}
                    <a href="https://app.printnode.com/account/apikeys" target="_blank" rel="noopener noreferrer" className="text-pizza-red hover:underline">
                      PrintNode Dashboard
                    </a>
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Printer</label>
                  <div className="flex gap-2">
                    <select
                      className="input-field flex-1"
                      value={config.printerId}
                      onChange={(e) => {
                        const selected = printers.find((p) => String(p.id) === e.target.value);
                        setConfig((c) => ({
                          ...c,
                          printerId: e.target.value,
                          printerName: selected?.name || '',
                        }));
                      }}
                    >
                      <option value="">Select a printer</option>
                      {printers.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.state})
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleFetchPrinters}
                      disabled={loadingPrinters}
                      className="btn-secondary text-sm px-3 disabled:opacity-50"
                    >
                      {loadingPrinters ? '...' : 'Refresh'}
                    </button>
                  </div>
                  {config.printerName && (
                    <p className="text-xs text-green-600 mt-1">Current: {config.printerName}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={config.enabled}
                    onChange={(e) => setConfig((c) => ({ ...c, enabled: e.target.checked }))}
                    className="w-4 h-4"
                  />
                  <label className="text-sm font-medium">Enable automatic printing for new orders</label>
                </div>

                <div className="flex gap-3 pt-2">
                  <button onClick={handleSave} disabled={saving} className="btn-primary disabled:opacity-50">
                    {saving ? 'Saving...' : 'Save Configuration'}
                  </button>
                  <button onClick={handleTestPrint} className="btn-secondary">
                    🖨️ Test Print
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Printer Status */}
          <div className="card p-6">
            <h3 className="font-display text-lg font-bold mb-3">Setup Guide</h3>
            <ol className="space-y-3 text-sm text-gray-600">
              <li className="flex gap-2">
                <span className="font-bold text-pizza-red">1.</span>
                <span>Create a free account at <a href="https://www.printnode.com" target="_blank" rel="noopener noreferrer" className="text-pizza-red hover:underline">printnode.com</a></span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-pizza-red">2.</span>
                <span>Download and install PrintNode client software on the computer connected to your kitchen printer</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-pizza-red">3.</span>
                <span>Generate an API key from your PrintNode dashboard</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-pizza-red">4.</span>
                <span>Enter the API key above, click "Refresh" to load printers, and select your kitchen printer</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-pizza-red">5.</span>
                <span>Click "Test Print" to verify the connection, then enable auto-printing</span>
              </li>
            </ol>
          </div>
        </div>

        {/* Print Job History */}
        <div>
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold">Print Job History</h2>
              <button onClick={fetchPrintJobs} className="text-sm text-pizza-red hover:underline">Refresh</button>
            </div>
            {printJobs.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <div className="text-3xl mb-2">🖨️</div>
                <p>No print jobs yet</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {printJobs.map((job) => (
                  <div key={job.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg text-sm">
                    <div>
                      <div className="flex items-center gap-2">
                        <span>{statusIcon[job.status] || '❓'}</span>
                        <span className="font-medium">
                          Order #{job.orderId?.slice(-6).toUpperCase() || '—'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {job.timestamp?.toDate?.()?.toLocaleString() || '—'}
                        {job.attempts > 1 && ` · ${job.attempts} attempts`}
                      </p>
                      {job.errorMessage && (
                        <p className="text-xs text-red-500">{job.errorMessage}</p>
                      )}
                    </div>
                    <span className={`badge ${
                      job.status === 'sent' ? 'bg-green-100 text-green-700' :
                      job.status === 'failed' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {job.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

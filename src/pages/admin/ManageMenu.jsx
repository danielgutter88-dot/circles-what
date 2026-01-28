import { useState, useEffect } from 'react';
import { collection, getDocs, doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import toast from 'react-hot-toast';

const EMPTY_PIZZA = {
  name: '',
  description: '',
  category: 'classic',
  prices: { small: 0, medium: 0, large: 0 },
  imageUrl: '',
  toppings: [],
  available: true,
};

export default function ManageMenu() {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PIZZA);
  const [toppingInput, setToppingInput] = useState('');

  useEffect(() => {
    fetchPizzas();
  }, []);

  async function fetchPizzas() {
    try {
      const snap = await getDocs(collection(db, 'pizzas'));
      setPizzas(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function startEdit(pizza) {
    setEditing(pizza.id);
    setForm({
      name: pizza.name || '',
      description: pizza.description || '',
      category: pizza.category || 'classic',
      prices: pizza.prices || { small: 0, medium: 0, large: 0 },
      imageUrl: pizza.imageUrl || '',
      toppings: pizza.toppings || [],
      available: pizza.available ?? true,
    });
  }

  function startNew() {
    setEditing('new');
    setForm({ ...EMPTY_PIZZA, toppings: [] });
  }

  function addTopping() {
    if (toppingInput.trim() && !form.toppings.includes(toppingInput.trim())) {
      setForm((f) => ({ ...f, toppings: [...f.toppings, toppingInput.trim()] }));
      setToppingInput('');
    }
  }

  function removeTopping(t) {
    setForm((f) => ({ ...f, toppings: f.toppings.filter((x) => x !== t) }));
  }

  async function handleSave() {
    if (!form.name || !form.description) {
      toast.error('Name and description are required');
      return;
    }
    try {
      if (editing === 'new') {
        const id = form.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        await setDoc(doc(db, 'pizzas', id), form);
        toast.success('Pizza added!');
      } else {
        await updateDoc(doc(db, 'pizzas', editing), form);
        toast.success('Pizza updated!');
      }
      setEditing(null);
      fetchPizzas();
    } catch (err) {
      console.error(err);
      toast.error('Failed to save');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this pizza from the menu?')) return;
    try {
      await deleteDoc(doc(db, 'pizzas', id));
      toast.success('Pizza removed');
      fetchPizzas();
    } catch {
      toast.error('Failed to delete');
    }
  }

  async function toggleAvailability(pizza) {
    try {
      await updateDoc(doc(db, 'pizzas', pizza.id), { available: !pizza.available });
      toast.success(`${pizza.name} is now ${!pizza.available ? 'available' : 'unavailable'}`);
      fetchPizzas();
    } catch {
      toast.error('Failed to update');
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="section-title">Manage Menu</h1>
        <button onClick={startNew} className="btn-primary">+ Add Pizza</button>
      </div>

      {/* Edit Form */}
      {editing && (
        <div className="card p-6 mb-8 border-2 border-pizza-red/20">
          <h3 className="font-display text-lg font-bold mb-4">
            {editing === 'new' ? 'Add New Pizza' : 'Edit Pizza'}
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input className="input-field" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
              <select className="input-field" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                <option value="classic">Classic</option>
                <option value="specialty">Specialty</option>
                <option value="build-your-own">Build Your Own</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea className="input-field h-20 resize-none" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Image URL</label>
              <input className="input-field" value={form.imageUrl} onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Small Price</label>
              <input type="number" step="0.01" className="input-field" value={form.prices.small} onChange={(e) => setForm((f) => ({ ...f, prices: { ...f.prices, small: parseFloat(e.target.value) || 0 } }))} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Medium Price</label>
              <input type="number" step="0.01" className="input-field" value={form.prices.medium} onChange={(e) => setForm((f) => ({ ...f, prices: { ...f.prices, medium: parseFloat(e.target.value) || 0 } }))} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Large Price</label>
              <input type="number" step="0.01" className="input-field" value={form.prices.large} onChange={(e) => setForm((f) => ({ ...f, prices: { ...f.prices, large: parseFloat(e.target.value) || 0 } }))} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Toppings</label>
              <div className="flex gap-2">
                <input className="input-field" value={toppingInput} onChange={(e) => setToppingInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTopping())} placeholder="Add topping" />
                <button type="button" onClick={addTopping} className="btn-secondary text-sm px-3">Add</button>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {form.toppings.map((t) => (
                  <span key={t} className="badge bg-gray-100 text-gray-700 gap-1">
                    {t}
                    <button onClick={() => removeTopping(t)} className="text-red-500 ml-1">×</button>
                  </span>
                ))}
              </div>
            </div>
            <div className="md:col-span-2 flex items-center gap-2">
              <input type="checkbox" checked={form.available} onChange={(e) => setForm((f) => ({ ...f, available: e.target.checked }))} className="w-4 h-4" />
              <label className="text-sm font-medium">Available on menu</label>
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <button onClick={handleSave} className="btn-primary">Save</button>
            <button onClick={() => setEditing(null)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      {/* Pizza List */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading menu...</div>
      ) : pizzas.length === 0 ? (
        <div className="text-center py-12 card">
          <p className="text-gray-500 mb-4">No pizzas in the menu yet.</p>
          <button onClick={startNew} className="btn-primary">Add Your First Pizza</button>
        </div>
      ) : (
        <div className="space-y-3">
          {pizzas.map((pizza) => (
            <div key={pizza.id} className={`card p-4 flex items-center gap-4 ${!pizza.available ? 'opacity-60' : ''}`}>
              {pizza.imageUrl && (
                <img src={pizza.imageUrl} alt={pizza.name} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold">{pizza.name}</h4>
                  <span className="badge bg-gray-100 text-gray-600 capitalize">{pizza.category}</span>
                  {!pizza.available && <span className="badge bg-red-100 text-red-600">Unavailable</span>}
                </div>
                <p className="text-sm text-gray-600 truncate">{pizza.description}</p>
                <p className="text-sm font-medium text-pizza-red">
                  ${pizza.prices?.small?.toFixed(2)} / ${pizza.prices?.medium?.toFixed(2)} / ${pizza.prices?.large?.toFixed(2)}
                </p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button onClick={() => toggleAvailability(pizza)} className="text-sm px-3 py-1 rounded-lg border hover:bg-gray-50">
                  {pizza.available ? 'Disable' : 'Enable'}
                </button>
                <button onClick={() => startEdit(pizza)} className="text-sm px-3 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100">
                  Edit
                </button>
                <button onClick={() => handleDelete(pizza.id)} className="text-sm px-3 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

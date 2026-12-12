import {useEffect, useState} from 'react';
import './App.css';
async function fetchItems() {
  const response =await fetch('/api/items');
  if (!response.ok) {throw new Error('Failed to load items');}
  return response.json();}
function ItemList({ items, onSelect }) {
  return(
    <ul>
      {items.map(item =>(<li key={item.id}>
    <button type="button" onClick={() => onSelect(item)}> {item.name} </button>
        </li>))}
    </ul>);}
function ItemDetail({ item, onBack }){
  return(
  <section>
      <h2>{item.name}</h2>
      <p>Price: {item.price ?? 'Not available'}</p>
      <button type="button" onClick={onBack}>Back</button>
    </section>);}
function AddForm({ onAdd }) {
  const [name, setName] = useState('');  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event)
   {event.preventDefault();
    if(name.trim()==='')
      {setError('Name is required.');
      return; }

    setError('');
    setSaving(true);
    try{
      if(await onAdd(name.trim())) 
        {
   setName(''); }} 
      finally { setSaving(false);}
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Name
        <input value={name} onChange={event => setName(event.target.value)} />
      </label>
      <button type="submit" disabled={saving}>Add</button>
      {error && <p role="alert">{error}</p>}
    </form>);}
export default function App() {
  const [items, setItems] = useState([]);
  const [addedItems, setAddedItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    async function load() {
      try {const data = await fetchItems();
    if (active) setItems(data);} 
      catch {if (active) setError('Failed to load items.');} 
     finally
      {if (active) setLoading(false);}}
    load();
    return () => { active = false; };},[]);
  async function addItem(name) {
    setError('');
    let created;
    try{const response = await fetch('/api/items',
        {method: 'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({ name })});
      if (!response.ok) throw new Error('Failed to add item');
      created = await response.json();} 
    catch {setError('Failed to add item.');
      return false;}
    setAddedItems(previous => [
      ...previous.filter(item => item.id !== created.id), created]);

    setLoading(true);
    try {setItems(await fetchItems());}
    catch {setError('Failed to refresh items.');} 
  finally {setLoading(false);}
    return true;}
  const visibleItems=[  ...items,
    ...addedItems.filter(added => !items.some(item => item.id === added.id))  ];
  return (
    <div>
      <h1>Items</h1>
      {loading && <p role="status">Loading...</p>}
      {error && <p role="alert">{error}</p>}
      {selected ?(
        <ItemDetail item={selected} onBack={() =>setSelected(null)} />   ) : (
        <>
          <ItemList items={visibleItems} onSelect={setSelected} />
          <AddForm onAdd={addItem} />
        </> )}
    </div>);}


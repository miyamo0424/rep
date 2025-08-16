import React, { useState } from "react";
import { Exercise } from "../models/entities";
import styles from "./ExerciseList.module.css";

interface Props {
  onAdd: (ex: Omit<Exercise, "id" | "userId" | "type" | "createdAt"> & { tags?: string[] }) => void;
}

const AddExerciseForm: React.FC<Props> = ({ onAdd }) => {
  const [name, setName] = useState<string>("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    onAdd({ name, tags });
    setName("");
    setTags([]);
    setTagInput("");
  };

  const handleTagAdd = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) {
      setTags(prev => [...prev, t]);
    }
    setTagInput("");
  };
  const handleTagRemove = (t: string) => {
    setTags(tags.filter(tag => tag !== t));
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>種目追加</h2>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="種目名" style={{ marginBottom: 8 }} />
      <div style={{ marginBottom: 8 }}>
        <input
          value={tagInput}
          onChange={e => setTagInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleTagAdd();
            }
          }}
          placeholder="タグを入力"
          style={{ width: 120, marginRight: 6 }}
        />
        <button type="button" onClick={handleTagAdd} style={{ background: '#2196f3', color: '#fff', border: 'none', borderRadius: 4, padding: '4px 12px', fontWeight: 'bold', cursor: 'pointer' }}>追加</button>
      </div>
      <div style={{ marginBottom: 12 }}>
        {tags.map(tag => (
          <span key={tag} style={{ display: 'inline-block', background: '#1976d2', color: '#fff', borderRadius: 12, padding: '2px 10px', marginRight: 6, marginBottom: 4, fontSize: 13 }}>
            {tag} <span style={{ cursor: 'pointer', marginLeft: 4 }} onClick={() => handleTagRemove(tag)}>×</span>
          </span>
        ))}
      </div>
      <button type="submit" style={{ background: '#2196f3', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 24px', fontWeight: 'bold', fontSize: 15, cursor: 'pointer' }} >追加</button>
    </form>
  );  
};

export default AddExerciseForm;

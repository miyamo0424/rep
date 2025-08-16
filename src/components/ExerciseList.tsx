import React, { useState } from "react";
import Modal from "./Modal";
import AddExerciseModal from "./AddExerciseModal";
import { Exercise } from "../models/entities";
import styles from "./ExerciseList.module.css";

interface Props {
	exercises: Exercise[];
	onDelete: (id: string) => void;
	onEdit: (id: string, name?: string, tags?: string[]) => void;
	onAddClick?: () => void;
	onAdd?: (ex: Omit<Exercise, "id" | "userId" | "type" | "createdAt"> & { tags?: string[] }) => void;
}


const ExerciseList: React.FC<Props> = ({ exercises, onDelete, onEdit, onAddClick, onAdd }) => {
	const [modalOpen, setModalOpen] = useState(false);
	const [currentEx, setCurrentEx] = useState<Exercise | null>(null);
	const [sets, setSets] = useState<{ weight: string; reps: string }[]>([]);
	const [deleteModalOpen, setDeleteModalOpen] = useState(false);
	const [addExerciseModalOpen, setAddExerciseModalOpen] = useState(false);
	const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
	const [editModalOpen, setEditModalOpen] = useState(false);
	const [editName, setEditName] = useState("");
	const [editTags, setEditTags] = useState<string[]>([]);
	const [editTagInput, setEditTagInput] = useState("");
	const [tagFilter, setTagFilter] = useState("");

	// タグで絞り込み
	const filteredExercises = tagFilter.trim()
		? exercises.filter(ex => (ex.tags || []).some(t => t.includes(tagFilter.trim())))
		: exercises;

	const openModal = (ex: Exercise) => {
		setCurrentEx(ex);
		setSets([{ weight: '', reps: '' }]);
		setModalOpen(true);
	};
	const closeModal = () => {
		setModalOpen(false);
		setCurrentEx(null);
		setSets([]);
	};
	const handleSetChange = (idx: number, field: 'weight' | 'reps', value: string) => {
		setSets(sets.map((s, i) => i === idx ? { ...s, [field]: value } : s));
	};
	const addSet = () => {
		setSets([...sets, { weight: '', reps: '' }]);
	};
	const handleComplete = () => {
		if (!currentEx) return;
		window.dispatchEvent(new CustomEvent('doExercise', { detail: { exId: currentEx.id, sets } }));
		closeModal();
	};
	// 編集モーダル
	const openEditModal = (ex: Exercise) => {
		setCurrentEx(ex);
		setEditName(ex.name);
		setEditTags(ex.tags ? [...ex.tags] : []);
		setEditTagInput("");
		setEditModalOpen(true);
	};
	const closeEditModal = () => {
		setEditModalOpen(false);
		setCurrentEx(null);
	};
	const handleEditTagAdd = () => {
		const t = editTagInput.trim();
		if (t && !editTags.includes(t)) {
			setEditTags([...editTags, t]);
		}
		setEditTagInput("");
	};
	const handleEditTagRemove = (t: string) => {
		setEditTags(editTags.filter(tag => tag !== t));
	};
	const handleEditSave = () => {
		if (!currentEx) return;
		// 名前とタグを更新
		onEdit(currentEx.id, editName, editTags);
		closeEditModal();
	};

	return (
		<div className={styles["exercise-list"]}>
			<div className={styles["exercise-list-header"]}>
				<h2 className={styles["exercise-list-title"]}>種目一覧</h2>
				{typeof onAddClick === 'function' && (
					<button
						onClick={() => setAddExerciseModalOpen(true)}
						className={styles["exercise-add-btn"]}
					>
						＋種目追加
					</button>
				)}
			</div>
			<input
				type="text"
				value={tagFilter}
				onChange={e => setTagFilter(e.target.value)}
				placeholder="タグで検索"
				className={styles["exercise-tag-filter"]}
			/>
			<div className={styles["exercise-table-scroll"]}>
				<table className={styles["exercise-table"]}>
					<thead>
						<tr>
							<th>種目名</th>
							<th>タグ</th>
							<th>操作</th>
						</tr>
					</thead>
					<tbody>
						{filteredExercises.map((ex) => (
							<tr key={ex.id}>
								<td className={styles["exercise-list-name"]}>{ex.name}</td>
								<td>
									{(ex.tags && ex.tags.length > 0) && (
										<span className={styles["exercise-tag-list"]}>
											{ex.tags.map(tag => (
												<span key={tag} className={styles["exercise-tag"]}>{tag}</span>
											))}
										</span>
									)}
								</td>
								<td>
									<button onClick={() => openEditModal(ex)} className={styles["exercise-edit-btn"]}>編集</button>
									<button onClick={() => { setDeleteTargetId(ex.id.toString()); setDeleteModalOpen(true); }} className={styles["exercise-delete-btn"]}>削除</button>
									<button onClick={() => openModal(ex)} className={styles["exercise-do-btn"]}>実施</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<Modal
				open={modalOpen}
				title="種目編集"
				onClose={closeModal}
				actions={
					<>
						<h3 className={styles["exercise-modal-title"]}>{currentEx?.name} 実施記録</h3>
						{sets.map((set, idx) => (
							<div key={idx} className={styles["exercise-modal-label"]}>
								<span>セット{idx + 1}：</span>
								<input type="number" placeholder="重量(kg)" value={set.weight} onChange={e => handleSetChange(idx, 'weight', e.target.value)} className={styles["exercise-modal-input"]} style={{ width: 80, marginRight: 8 }} />
								<input type="number" placeholder="回数" value={set.reps} onChange={e => handleSetChange(idx, 'reps', e.target.value)} className={styles["exercise-modal-input"]} style={{ width: 60 }} />
							</div>
						))}
						<button onClick={addSet} className={styles["exercise-modal-btn"]}>＋セット追加</button>
						<button onClick={handleComplete} className={styles["exercise-do-btn"]}>完了</button>
					</>
				}
				ariaLabel="種目編集モーダル" ></Modal>
			<Modal
				open={editModalOpen && !!currentEx}
				title="種目編集"
				onClose={closeEditModal}
				actions={
					<>
						<input
							type="text"
							value={editName}
							onChange={e => setEditName(e.target.value)}
							className={styles["exercise-modal-input"]}
							placeholder="種目名"
							style={{ width: 180, marginBottom: 8 }}
						/>
						<div style={{ marginBottom: 8 }}>
							<input
								type="text"
								value={editTagInput}
								onChange={e => setEditTagInput(e.target.value)}
								placeholder="タグを追加"
								className={styles["exercise-modal-input"]}
								style={{ width: 120, marginRight: 6 }}
							/>
							<button type="button" onClick={handleEditTagAdd} className={styles["exercise-modal-btn"]}>追加</button>
						</div>
						<div style={{ marginBottom: 12 }}>
							{editTags.map(tag => (
								<span key={tag} className={styles["exercise-modal-tag"]}>
									{tag} <span style={{ cursor: 'pointer', marginLeft: 4 }} onClick={() => handleEditTagRemove(tag)}>×</span>
								</span>
							))}
						</div>
						<button onClick={handleEditSave} className={styles["exercise-modal-btn"]}>保存</button>

					</>
				}
				ariaLabel="種目編集モーダル"
			></Modal>

			{/* 共通Modalサンプル: 削除確認 */}
			<Modal
				open={deleteModalOpen && !!deleteTargetId}
				title="本当に削除しますか？"
				onClose={() => setDeleteModalOpen(false)}
				actions={
					<>
						<div style={{ color: 'var(--color-text-dim)', marginBottom: 8 }}>この操作は元に戻せません。</div>

						<button
							onClick={() => { if (deleteTargetId) { onDelete(deleteTargetId); setDeleteModalOpen(false); } }}
							className="btn btn-danger"
						>削除</button>
					</>
				}
				ariaLabel="削除確認モーダル"
			>
			</Modal>
			{/* 共通化したAddExerciseModalで種目追加 */}
				<AddExerciseModal
					open={addExerciseModalOpen}
					onClose={() => setAddExerciseModalOpen(false)}
					onAdd={ex => {
					console.log("Adding exercise:", ex);
					if (onAdd) onAdd(ex);
					setAddExerciseModalOpen(false);
				}}
				/>
		</div >
	);
};

export default ExerciseList;

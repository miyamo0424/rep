
import React from "react";
import Modal from "./Modal";
import AddExerciseForm from "./AddExerciseForm";

import { Exercise } from "../models/entities";
interface Props {
	open: boolean;
	onAdd: (ex: Omit<Exercise, "id" | "userId" | "type" | "createdAt"> & { tags?: string[] }) => void;
	onClose: () => void;
}

const AddExerciseModal: React.FC<Props> = ({ open, onAdd, onClose }) => {
	return (
		<Modal open={open} title="種目追加" onClose={onClose} ariaLabel="種目追加モーダル">
			<AddExerciseForm onAdd={(v) => {
             console.log("Adding exercise:", v);
             onAdd(v);
            }} />
		</Modal>
	);
};

export default AddExerciseModal;

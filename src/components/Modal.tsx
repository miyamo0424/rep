import React, { ReactNode, useEffect, useRef } from "react";
import styles from "./ExerciseList.module.css";

interface ModalProps {
    open: boolean;
    title?: string;
    onClose: () => void;
    actions?: ReactNode;
    ariaLabel?: string;
    children?: ReactNode;
}

const Modal: React.FC<ModalProps> = ({ open, title, onClose, actions, ariaLabel, children }) => {
    const ref = useRef<HTMLDivElement>(null);

    // ESCキーや外側クリックで閉じる
    useEffect(() => {
        if (!open) return;
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        const handleClick = (e: MouseEvent) => {
            if (ref.current && e.target instanceof Node && ref.current === e.target) onClose();
        };
        window.addEventListener("keydown", handleKey);
        ref.current?.addEventListener("mousedown", handleClick);
        return () => {
            window.removeEventListener("keydown", handleKey);
            ref.current?.removeEventListener("mousedown", handleClick);
        };
    }, [open, onClose]);

    if (!open) return null;
    return (
        <div className={styles["exercise-modal-bg"]} ref={ref}>
            <div className={styles["exercise-modal"]}>
                <div className="modal" role="document">
                    {title && <h3 className="exercise-modal-title">{title}</h3>}
                    {children}
                    {actions && <>{actions}</>}
                    <div style={{ marginTop: 12 }}>
                        <button onClick={onClose} className={styles["btn btn-ghost"]}>キャンセル</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Modal;

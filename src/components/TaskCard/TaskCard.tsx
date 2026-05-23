import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Tag, Badge } from "antd";
import {
  DeleteOutlined,
  CalendarOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { Task } from "../../types";
import styles from "./TaskCard.module.css";

interface TaskCardProps {
  task: Task;
  onDelete: (id: string) => void;
  onClick: (task: Task) => void;
}

const PRIORITY_CONFIG = {
  low: { color: "#10b981", label: "Low" },
  medium: { color: "#f59e0b", label: "Medium" },
  high: { color: "#ef4444", label: "High" },
  urgent: { color: "#7c3aed", label: "Urgent" },
};

export function TaskCard({ task, onDelete, onClick }: TaskCardProps) {
  const priority = PRIORITY_CONFIG[task.priority];

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    cursor: isDragging ? "grabbing" : "grab",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={styles.card}
      {...attributes}
      {...listeners}
      onClick={() => onClick(task)}
    >
      <div
        className={styles.priorityBar}
        style={{ background: priority.color }}
      />

      <div className={styles.content}>
        <div className={styles.header}>
          <span className={styles.title}>{task.title}</span>
          <button
            className={styles.deleteBtn}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
          >
            <DeleteOutlined />
          </button>
        </div>

        {task.description && (
          <p className={styles.description}>{task.description}</p>
        )}

        {task.tags.length > 0 && (
          <div className={styles.tags}>
            {task.tags.map((tag) => (
              <Tag key={tag} className={styles.tag}>
                {tag}
              </Tag>
            ))}
          </div>
        )}

        <div className={styles.footer}>
          <Badge
            color={priority.color}
            text={priority.label}
            className={styles.priority}
          />
          <div className={styles.meta}>
            {task.assignee && (
              <span className={styles.metaItem}>
                <UserOutlined /> {task.assignee}
              </span>
            )}
            {task.due_date && (
              <span className={styles.metaItem}>
                <CalendarOutlined /> {task.due_date}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

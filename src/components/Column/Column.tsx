import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { PlusOutlined } from "@ant-design/icons";
import { TaskCard } from "../TaskCard/TaskCard";
import type { Column as ColumnType, Task } from "../../types";
import styles from "./Column.module.css";

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
  onAddTask: (columnId: string) => void;
  onDeleteTask: (id: string) => void;
  onClickTask: (task: Task) => void;
}

export function Column({
  column,
  tasks,
  onAddTask,
  onDeleteTask,
  onClickTask,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div className={`${styles.column} ${isOver ? styles.over : ""}`}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <span className={styles.dot} style={{ background: column.color }} />
          <h3 className={styles.title}>{column.title}</h3>
          <span className={styles.count}>{tasks.length}</span>
        </div>
        <button
          className={styles.addBtn}
          onClick={() => onAddTask(column.id)}
          title="Adicionar tarefa"
        >
          <PlusOutlined />
        </button>
      </div>

      {/* SortableContext define a ordem dos items dentro desta coluna */}
      <SortableContext
        id={column.id}
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div ref={setNodeRef} className={styles.taskList}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onDelete={onDeleteTask}
              onClick={onClickTask}
            />
          ))}

          {tasks.length === 0 && (
            <div className={styles.empty}>Sem tarefas</div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

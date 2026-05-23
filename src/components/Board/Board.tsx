import { useState } from "react";
import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import { Modal, Form, Input, Select, DatePicker, Button, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { Column } from "../Column/Column";
import { useColumns } from "../../hooks/useColumns";
import {
  useTasks,
  useCreateTask,
  useDeleteTask,
  useMoveTask,
} from "../../hooks/useTasks";
import type { Task } from "../../types";
import { PRIORITIES } from "../../types";
import styles from "./Board.module.css";
import { TaskEditModal } from "../TaskEditModal/TaskEditModal";

export function Board() {
  const { data: columns = [], isLoading: colLoading } = useColumns();
  const { data: tasks = [], isLoading: taskLoading } = useTasks();
  const createTask = useCreateTask();
  const deleteTask = useDeleteTask();
  const moveTask = useMoveTask();

  const [form] = Form.useForm();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null);
  const [messageApi, contextHolder] = message.useMessage();

  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Configura o sensor — exige 8px de movimento antes de iniciar drag
  // Evita que cliques normais activem o drag acidentalmente
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
  );

  const getTasksForColumn = (columnId: string) =>
    tasks
      .filter((t) => t.column_id === columnId)
      .sort((a, b) => a.position - b.position);

  // Dispara quando soltas o card
  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over) return; // soltou fora de qualquer zona droppable

    const taskId = active.id as string;
    const overId = over.id as string;

    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    // Descobre se soltou numa coluna ou em cima de outro card
    const targetColumnId =
      columns.find((c) => c.id === overId)?.id ?? // soltou na coluna
      tasks.find((t) => t.id === overId)?.column_id ?? // soltou num card
      null;

    if (!targetColumnId) return;

    const targetTasks = getTasksForColumn(targetColumnId);
    const newPosition = targetTasks.length;

    try {
      await moveTask.mutateAsync({
        id: taskId,
        columnId: targetColumnId,
        position: newPosition,
      });
    } catch {
      messageApi.error("Erro ao mover tarefa");
    }
  }

  function handleAddTask(columnId: string) {
    setActiveColumnId(columnId);
    setModalOpen(true);
  }

  async function handleSubmit(values: any) {
    if (!activeColumnId) return;
    const columnTasks = getTasksForColumn(activeColumnId);

    try {
      await createTask.mutateAsync({
        title: values.title,
        description: values.description ?? null,
        column_id: activeColumnId,
        position: columnTasks.length,
        priority: values.priority ?? "medium",
        tags: values.tags
          ? values.tags
              .split(",")
              .map((t: string) => t.trim())
              .filter(Boolean)
          : [],
        assignee: values.assignee ?? null,
        due_date: values.due_date ? values.due_date.format("YYYY-MM-DD") : null,
      });
      messageApi.success("Tarefa criada!");
      form.resetFields();
      setModalOpen(false);
    } catch {
      messageApi.error("Erro ao criar tarefa");
    }
  }

  async function handleDeleteTask(id: string) {
    try {
      await deleteTask.mutateAsync(id);
      messageApi.success("Tarefa eliminada");
    } catch {
      messageApi.error("Erro ao eliminar tarefa");
    }
  }

  function handleClickTask(task: Task) {
    setEditingTask(task);
    setEditModalOpen(true);
  }

  if (colLoading || taskLoading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <p>A carregar board...</p>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      {contextHolder}

      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.logo}>TaskFlow</h1>
          <span className={styles.subtitle}>Agile Kanban Board</span>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.taskCount}>
            {tasks.length} tarefa{tasks.length !== 1 ? "s" : ""}
          </span>
        </div>
      </header>

      {/* DndContext envolve todo o board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
        <main className={styles.board}>
          {columns.map((column) => (
            <Column
              key={column.id}
              column={column}
              tasks={getTasksForColumn(column.id)}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onClickTask={handleClickTask}
            />
          ))}
        </main>
      </DndContext>

      <Modal
        title="Nova Tarefa"
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        style={{ background: "#1a1d27" }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="title"
            label={<span style={{ color: "#94a3b8" }}>Título</span>}
            rules={[{ required: true, message: "Título obrigatório" }]}
          >
            <Input
              placeholder="Nome da tarefa"
              style={{
                background: "#13151f",
                borderColor: "#2d3148",
                color: "#e2e8f0",
              }}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label={<span style={{ color: "#94a3b8" }}>Descrição</span>}
          >
            <Input.TextArea
              rows={3}
              placeholder="Descrição opcional"
              style={{
                background: "#13151f",
                borderColor: "#2d3148",
                color: "#e2e8f0",
              }}
            />
          </Form.Item>

          <Form.Item
            name="priority"
            label={<span style={{ color: "#94a3b8" }}>Prioridade</span>}
            initialValue="medium"
          >
            <Select
              options={PRIORITIES.map((p) => ({
                value: p,
                label: p.charAt(0).toUpperCase() + p.slice(1),
              }))}
            />
          </Form.Item>

          <Form.Item
            name="assignee"
            label={<span style={{ color: "#94a3b8" }}>Responsável</span>}
          >
            <Input
              placeholder="Nome do responsável"
              style={{
                background: "#13151f",
                borderColor: "#2d3148",
                color: "#e2e8f0",
              }}
            />
          </Form.Item>

          <Form.Item
            name="tags"
            label={
              <span style={{ color: "#94a3b8" }}>
                Tags (separadas por vírgula)
              </span>
            }
          >
            <Input
              placeholder="ex: frontend, bug, feature"
              style={{
                background: "#13151f",
                borderColor: "#2d3148",
                color: "#e2e8f0",
              }}
            />
          </Form.Item>

          <Form.Item
            name="due_date"
            label={<span style={{ color: "#94a3b8" }}>Data limite</span>}
          >
            <DatePicker
              style={{
                width: "100%",
                background: "#13151f",
                borderColor: "#2d3148",
              }}
              format="YYYY-MM-DD"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, marginTop: 8 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={createTask.isPending}
              icon={<PlusOutlined />}
              style={{
                width: "100%",
                background: "#6366f1",
                borderColor: "#6366f1",
              }}
            >
              Criar Tarefa
            </Button>
          </Form.Item>
        </Form>
      </Modal>
      <TaskEditModal
        task={editingTask}
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setEditingTask(null);
        }}
      />
    </div>
  );
}

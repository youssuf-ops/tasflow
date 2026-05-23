import { useEffect } from "react";
import { Modal, Form, Input, Select, DatePicker, Button, message } from "antd";
import dayjs from "dayjs";
import { useUpdateTask } from "../../hooks/useTasks";
import type { Task } from "../../types";
import { PRIORITIES } from "../../types";

interface TaskEditModalProps {
  task: Task | null;
  open: boolean;
  onClose: () => void;
}

export function TaskEditModal({ task, open, onClose }: TaskEditModalProps) {
  const [form] = Form.useForm();
  const updateTask = useUpdateTask();
  const [messageApi, contextHolder] = message.useMessage();

  // Quando o modal abre com uma tarefa, preenche o formulário
  useEffect(() => {
    if (task && open) {
      form.setFieldsValue({
        title: task.title,
        description: task.description,
        priority: task.priority,
        assignee: task.assignee,
        tags: task.tags.join(", "),
        due_date: task.due_date ? dayjs(task.due_date) : null,
      });
    }
  }, [task, open, form]);

  async function handleSubmit(values: any) {
    if (!task) return;

    try {
      await updateTask.mutateAsync({
        id: task.id,
        updates: {
          title: values.title,
          description: values.description ?? null,
          priority: values.priority,
          assignee: values.assignee ?? null,
          tags: values.tags
            ? values.tags
                .split(",")
                .map((t: string) => t.trim())
                .filter(Boolean)
            : [],
          due_date: values.due_date
            ? values.due_date.format("YYYY-MM-DD")
            : null,
        },
      });
      messageApi.success("Tarefa actualizada!");
      onClose();
    } catch {
      messageApi.error("Erro ao actualizar tarefa");
    }
  }

  return (
    <>
      {contextHolder}
      <Modal
        title="Editar Tarefa"
        open={open}
        onCancel={onClose}
        footer={null}
        style={{ background: "#1a1d27" }}
        destroyOnHidden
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
              loading={updateTask.isPending}
              style={{
                width: "100%",
                background: "#6366f1",
                borderColor: "#6366f1",
              }}
            >
              Guardar Alterações
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

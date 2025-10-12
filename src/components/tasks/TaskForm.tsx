// "use client";
//
// import { useForm } from "react-hook-form";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
//
// export function TaskForm({
//   onSubmit,
//   initial,
// }: {
//   onSubmit: (data: any) => void;
//   initial?: any;
// }) {
//   const { register, handleSubmit, reset } = useForm({
//     defaultValues: {
//       title: initial?.title || "",
//       description: initial?.description || "",
//       priority: initial?.priority || "medium",
//       status: initial?.status || "todo",
//     },
//   });
//
//   const handle = (data: any) => {
//     onSubmit(data);
//     reset();
//   };
//
//   return (
//     <form
//       onSubmit={handleSubmit(handle)}
//       className="space-y-3 p-4 bg-gray-50 rounded border"
//     >
//       <Input
//         placeholder="Название задачи"
//         {...register("title", { required: true })}
//       />
//       <textarea
//         {...register("description")}
//         placeholder="Описание"
//         className="w-full border rounded p-2 text-sm"
//       />
//       <select {...register("priority")} className="w-full border p-2 rounded">
//         <option value="low">Low</option>
//         <option value="medium">Medium</option>
//         <option value="high">High</option>
//       </select>
//       <select {...register("status")} className="w-full border p-2 rounded">
//         <option value="todo">To Do</option>
//         <option value="in-progress">In Progress</option>
//         <option value="done">Done</option>
//       </select>
//       <Button type="submit" className="w-full">
//         Сохранить
//       </Button>
//     </form>
//   );
// }
"use client";

import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Task } from "@/types/models";

type TaskFormData = {
  title: string;
  description?: string;
  priority: "low" | "medium" | "high";
  status: "todo" | "in-progress" | "done";
};

export function TaskForm({
  initial,
  onSubmit,
}: {
  initial?: Partial<TaskFormData>;
  onSubmit: (data: TaskFormData) => void;
}) {
  const { register, handleSubmit, reset, setValue } = useForm<TaskFormData>({
    defaultValues: {
      title: initial?.title ?? "",
      description: initial?.description ?? "",
      priority: initial?.priority ?? "medium",
      status: initial?.status ?? "todo",
    },
  });

  // ✅ автоматически обновляем значение при редактировании задачи
  if (initial?.title && initial.title !== "") {
    setValue("title", initial.title);
  }

  const submit = (data: TaskFormData) => {
    const safeData: TaskFormData = {
      title:
        typeof data.title === "string" && data.title.trim().length > 0
          ? data.title.trim()
          : "Без названия",
      description: data.description ? String(data.description).trim() : "",
      priority: data.priority,
      status: data.status,
    };

    onSubmit(safeData);
    reset({
      title: "",
      description: "",
      priority: "medium",
      status: "todo",
    });
  };

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="space-y-3 bg-white border p-4 rounded shadow-sm"
    >
      <div>
        <label className="block text-sm font-medium mb-1">
          Название задачи *
        </label>
        <Input
          {...register("title", { required: "Название обязательно" })}
          placeholder="Введите название задачи"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Описание</label>
        <Input
          {...register("description")}
          placeholder="Краткое описание (необязательно)"
        />
      </div>

      <div className="flex gap-2">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Приоритет</label>
          <select
            {...register("priority")}
            className="w-full border p-2 rounded bg-gray-50"
          >
            <option value="low">Низкий</option>
            <option value="medium">Средний</option>
            <option value="high">Высокий</option>
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Статус</label>
          <select
            {...register("status")}
            className="w-full border p-2 rounded bg-gray-50"
          >
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>

      <Button type="submit" className="w-full mt-3">
        💾 Сохранить
      </Button>
    </form>
  );
}

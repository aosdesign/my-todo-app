"use client";

import { useEffect, useState } from "react";
import { supabase, type Todo } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2 } from "lucide-react";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTodos();
  }, []);

  async function fetchTodos() {
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    if (data) setTodos(data);
    setLoading(false);
  }

  async function addTodo() {
    const title = newTitle.trim();
    if (!title) return;
    const { data, error } = await supabase
      .from("todos")
      .insert({ title })
      .select()
      .single();
    if (error) {
      setError(error.message);
      return;
    }
    if (data) {
      setTodos((prev) => [data, ...prev]);
      setNewTitle("");
    }
  }

  async function toggleTodo(todo: Todo) {
    const { data } = await supabase
      .from("todos")
      .update({ is_completed: !todo.is_completed })
      .eq("id", todo.id)
      .select()
      .single();
    if (data) {
      setTodos((prev) => prev.map((t) => (t.id === todo.id ? data : t)));
    }
  }

  async function deleteTodo(id: number) {
    await supabase.from("todos").delete().eq("id", id);
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  const remaining = todos.filter((t) => !t.is_completed).length;

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-lg">
        <CardHeader className="pb-4">
          <CardTitle className="text-2xl font-bold text-slate-800">
            ToDoリスト
          </CardTitle>
          {!loading && (
            <p className="text-sm text-slate-500">
              {remaining === 0
                ? "すべて完了しました！"
                : `残り ${remaining} 件`}
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <p className="text-sm text-red-500 bg-red-50 p-3 rounded-lg">
              エラー: {error}
            </p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addTodo();
            }}
            className="flex gap-2"
          >
            <Input
              placeholder="新しいタスクを入力..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={!newTitle.trim()}>
              追加
            </Button>
          </form>

          {loading ? (
            <p className="text-center text-slate-400 py-8">読み込み中...</p>
          ) : todos.length === 0 ? (
            <p className="text-center text-slate-400 py-8">
              タスクがありません
            </p>
          ) : (
            <ul className="space-y-2">
              {todos.map((todo) => (
                <li
                  key={todo.id}
                  className="flex items-center gap-3 p-3 rounded-lg border bg-white hover:bg-slate-50 transition-colors"
                >
                  <Checkbox
                    checked={todo.is_completed}
                    onCheckedChange={() => toggleTodo(todo)}
                  />
                  <span
                    className={`flex-1 text-sm ${
                      todo.is_completed
                        ? "line-through text-slate-400"
                        : "text-slate-700"
                    }`}
                  >
                    {todo.title}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-slate-400 hover:text-red-500"
                    onClick={() => deleteTodo(todo.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

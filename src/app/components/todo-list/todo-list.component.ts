import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, style, animate, transition } from '@angular/animations';
import { TodoService } from '../../services/todo.service';
import { Todo } from '../../models/todo.model';

@Component({
  selector: 'app-todo-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-list.component.html',
  styleUrls: ['./todo-list.component.css'],
  animations: [
    trigger('fadeSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-10px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('250ms ease-in', style({ opacity: 0, transform: 'translateX(20px)' }))
      ])
    ])
  ]
})
export class TodoListComponent implements OnInit {
  todos: Todo[] = [];
  loading = false;
  error = '';
  newTask: string = '';

  constructor(private todoService: TodoService) {}

  ngOnInit(): void {
    this.loadTodos();
  }

  loadTodos() {
    this.loading = true;
    this.todoService.getTodos().subscribe({
      next: (data) => {
        // aseguramos que todos tengan el campo editing
        this.todos = data.map((t: Todo) => ({ ...t, editing: false }));
        this.loading = false;
      },
      error: (err) => {
        console.error('❌ Error cargando tareas:', err);
        this.error = 'Error al cargar tareas desde la API';
        this.loading = false;
      }
    });
  }

  addTask(title: string) {
    const taskText = title.trim();
    if (!taskText) return;

    const newTodo: Partial<Todo> = { title: taskText, completed: false };

    this.todoService.addTodo(newTodo).subscribe({
      next: (todo) => {
        // añadimos la tarea y seteamos editing en false
        this.todos.push({ ...todo, editing: false });
        this.newTask = '';
      },
      error: () => (this.error = 'Error al crear tarea')
    });
  }

  toggle(todo: Todo) {
    if (!todo.id) return;
    const updated = { ...todo, completed: !todo.completed };

    this.todoService.updateTodo(todo.id, updated).subscribe({
      next: (res) => (todo.completed = res.completed ?? !todo.completed),
      error: () => (this.error = 'Error al actualizar tarea')
    });
  }

  enableEdit(todo: Todo) {
    this.todos.forEach((t) => (t.editing = false));
    todo.editing = true;
  }

  saveEdit(todo: Todo) {
    todo.editing = false;
    if (!todo.id) return;

    this.todoService.updateTodo(todo.id, { title: todo.title }).subscribe({
      next: () => console.log('✏️ Tarea editada:', todo),
      error: () => (this.error = 'Error al editar tarea')
    });
  }

  delete(todo: Todo) {
    if (!todo.id) return;

    this.todoService.deleteTodo(todo.id).subscribe({
      next: () => {
        this.todos = this.todos.filter((t) => t.id !== todo.id);
      },
      error: () => (this.error = 'Error al eliminar tarea')
    });
  }
}

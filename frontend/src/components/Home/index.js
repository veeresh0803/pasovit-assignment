import { Component } from "react";

class Home extends Component {
    state = { todoList: [] };

    componentDidMount() {
        // Fetch todo list from backend API when component mounts
        this.fetchTodoList();
    }
    
    fetchTodoList = async () => {
        try {
            const response = await fetch("http://localhost:3000/todos/");
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                this.setState({ todoList: data });
            }
        } catch (error) {
            console.error("Error fetching todo list:", error);
        }
    }
    
 

    render() {
        const { todoList } = this.state

        return (
            <div>
                <h1>Todo List</h1>
                <ul>
                    {todoList.map((todo) => (
                        <li key={todo.id}>{todo.name}</li>
                    ))}
                </ul>
            </div>
        )
    }
}

export default Home;
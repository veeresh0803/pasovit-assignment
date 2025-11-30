import { Component } from "react";

import "./index.css"

class Login extends Component {
    state = {username:"", password:"", errorMsg:""}

    handleLogin = async (e) => {
        e.preventDefault()
        const {username, password} = this.state
        try {
            const url = "http://localhost:5000/login/"
            const options = {
                method: "POST",
                headers: {
                    "Content-Type":"application/json"
                },
                body: JSON.stringify({
                    username: username,
                    password: password,
            })
            }
            const response = await fetch(url, options)
            if (response.ok === true) {
                const data = await response.json()
                console.log(data)
                this.setState({errorMsg: ""})
                window.location.href = "/"

            } else {
                const errorData = await response.json()
                this.setState({errorMsg: errorData})
            }
        } 
        catch (error) {
            this.setState({errorMsg: "Login failed. Please try again."})
        }

    }

    render() {
        const {username, password, errorMsg} = this.state
        const error = errorMsg !== "" ? true : false
        return (
            <div className="container">
                <h1>Login</h1>
                <form onSubmit={this.handleLogin}>
                    <label>Username:</label>
                    <input type="text" value={username} onChange={(e) => this.setState({username: e.target.value})} />
                    <br />
                    <label>Password:</label>
                    <input type="password" value={password} onChange={(e) => this.setState({password: e.target.value})} />
                    <br />
                    <button type="submit">Login</button>
                </form>
                {error && <p style={{color: "red"}}>{errorMsg}</p>}
            </div>
        )
    }
}

export default Login;
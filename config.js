import pc from "picocolors"
import inquirer from "inquirer";
import { loadSettings, saveEmail } from "./configManager.js";

const namePadding = 10
const descPadding = 60
const commandsList = {
    "update": "change/view save email and save folder location".padEnd(descPadding), 
    "exit": "close the program " + pc.gray("(leave background task running)".padEnd(descPadding - 18)), 
    "help": "show a list of all commands".padEnd(descPadding)
}

const enterCommand = () => new Promise(async (resolve, reject) => {
    const command = await inquirer.prompt([{
        type: "input",
        name: "command",
        message: ">>"
    }]);

    resolve(command);
    return;
})

const enterUpdateField = () => new Promise(async (resolve, reject) => {
    const updateField = await inquirer.prompt([{
        type: "select",
        name: "updateField",
        message: "What do you want to update?",
        choices: [
            "email",
            "folder location"
        ]
    }])

    resolve(updateField);
    return;
})

const enterUpdateEmail = (currentEmail) => new Promise(async (resolve, reject) => {
    const updateEmail = await inquirer.prompt([{
        type: "input",
        name: "updateEmail",
        message: "Enter new here:",
        default: currentEmail
    }])

    resolve(updateEmail);
    return;
})

async function script() {
    console.log(
        `Email Backup Config, enter command below ${ pc.gray(`(type ${pc.italic("help")} to see a list of commands)`) }`
    );
    let { command } = await enterCommand(); 
    // Invalid command 
    while (!Object.keys(commandsList).includes(command)) {
        console.log(`${pc.redBright("please enter a valid command")} ${ pc.gray(`(type ${pc.italic("help")} to see a list of commands)`) }`)
        const newCommand = await enterCommand();
        command = newCommand.command;
    }

    // Help command
    if (command === "help") {
        const commandName = Object.keys(commandsList);
        const commandDesc = Object.values(commandsList);

        // Display table
        // Create header
        console.log("-".padEnd((namePadding + descPadding) + 6, "-"))
        console.log(`| ${"Name".padEnd(namePadding)}| ${"Description".padEnd(descPadding)} |`)

        // Display information
        commandName.forEach((name, index) => {
            console.log(`| ${name.padEnd(namePadding)}| ${commandDesc[index]} |`); 
        })

        // Create footer
        console.log("-".padEnd((namePadding + descPadding) + 6, "-"))
    }

    // Update command
    if (command === "update") {
        // Display information
        const { email, folderLocation } = await loadSettings;
        console.log(`Email: ${pc.green( (email === "") ? "unknown" : email )} \nFolder Location: ${pc.green( (folderLocation === "") ? "unknown" : folderLocation )}`);
        
        const { updateField } = await enterUpdateField();
        if (updateField === "email") {
            // Enter new email
            const { updateEmail } = await enterUpdateEmail((email === "") ? "unknown" : email);
            await saveEmail(updateEmail)
        }
    }

    // Exit command
    if (command === "exit") console.log(`Goodbye ${pc.gray("(App is still running in the background)")}`);
    if (command !== "exit") await script();
}

script()
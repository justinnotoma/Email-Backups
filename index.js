import { globby } from "globby";
import inquirer from 'inquirer';
import { fileUpdate, fileCheck } from "./fileManager.cjs"

// Reading script
// Intro
async function intro() {
    console.log("Welcome to Emailbackup! \nplease select a file location")

    let filePath = ''
    let runLoop = true
    let currentPath = '../../'

    const filePathSelection = async () => {
        // Get the available path
        let availablePaths = await globby(`${currentPath}*`, { 
            onlyDirectories: true 
        })

        // If there is more no folder, then return
        if (availablePaths.length === 0) return

        // Format options
        const formattedList = []
        availablePaths.forEach((item) => {
            const itemSplit = item.split('/')
            const formatteditem = itemSplit[itemSplit.length - 1]
            formattedList.push(formatteditem)
        })
        availablePaths = formattedList

        // Add an option to use the folder above
        const currentPathSplit = currentPath.split('/')
        const currentFolder = currentPathSplit[currentPathSplit.length - 2]

        if (currentFolder !== '..') availablePaths.unshift(`Use ${currentFolder}`)


        // Prompt user to select a file path
        const answer = await inquirer.prompt([{
            type: 'list',
            name: 'choice',
            message: 'Select a file path:',
            choices: availablePaths
        }])

        // If the user didn't select a new folder, then return
        if (answer.choice === `Use ${currentFolder}`) return

        currentPath += answer.choice + '/'
        filePath = currentPath

        await filePathSelection()
    }

    const newFilePath = await filePathSelection()

    // Update the file path for the saved backups
    fileUpdate(filePath)

}

if (fileCheck() === false) intro()

if (fileCheck() === true) console.log('running')


// if (savedPath) console.log('running')
// if (savedPath === false) intro()
// Outro
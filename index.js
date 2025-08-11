import { globby } from "globby";
import inquirer from 'inquirer';
import { fileUpdate, fileCheck, folderReader } from "./fileManager.cjs"


async function fileChange() {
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

async function intro() {
    if (fileCheck() === false) {
        await fileChange()
        await folderReader()
        return
    } 

    
    // Create the inquirer prompt
    const askQuestion = () => new Promise(async (resolve, reject) => {
        const result = inquirer.prompt([
            {
              type: 'list',
              name: 'fileChange',
              message: 'Do you want to change the file path?',
              choices: ['Yes', 'No']
            }
        ]);

        resolve(await result)
    })
    
    // Timeout to auto-select "No"
    let runLoop;
    function autoSelectAnswerAfterTimeout(ms) {
      return new Promise((resolve) => {
        let counter = 1
        runLoop = setInterval(() => {
            if (counter > 5) {
                console.clear();
                process.stdin.pause(); // stop waiting for input
                resolve({ fileChange: 'No' }); // Simulate auto-answer      
            }
            counter++
        }, 1000);
      });
    }
    
    (async () => {
      try {
        const result = await Promise.race([
          askQuestion(),               // user input
          autoSelectAnswerAfterTimeout(5000) // timeout fallback
        ]);

        clearInterval(runLoop)
    
        if (result.fileChange === "Yes") {
            await fileChange()
            await folderReader()
            return
        }

        if (result.fileChange === "No") {
            await folderReader()
            return
        }
      } catch (err) {
        console.error('Something went wrong:', err);
      }
    })();
}


await intro()
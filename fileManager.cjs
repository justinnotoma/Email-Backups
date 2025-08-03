const fs = require('fs')
const nodemailer = require('nodemailer')
const choridar = require('chokidar')

function fileCheck() {
    return fs.existsSync('path.txt')
}

function fileUpdate(filePath) {
    const doesExists = fileCheck()

    // Doesn't exist
    if (doesExists === false) {
        // Create txt file
        fs.writeFile('path.txt', filePath, (err) => {
            if (err) throw err
            else console.log('path saved :)')
        })
    }

    // Does exist
    if (doesExists === true) {
        // See what the current path is
        fs.readFile('path.txt', "utf8", (err, data) => {
            if (err) throw err
                
            // See if the current path is the same as the new one
            if (data == filePath) throw {"Error": {"message": "File path is already being use", "code": 403}}
            
            // Update the file path
            fs.writeFile('path.txt', filePath, (err) => {
                if (err) throw err
                else console.log('path saved :)')
            })
        })
    }
}

async function folderReader() {
    // get the file path
    const getFilePath = () => new Promise((resolve, reject) => {
        fs.readFile('path.txt', "utf8", (err, data) => {
            if (err) return reject(err)
            resolve(data)
        })
    })

    const filePath = await getFilePath()
    
    const watcher = choridar.watch(filePath, {
        ignoreInitial: true
    })
    
    watcher.on('add', (path) => {
        console.log(`new backup created: ${path}`)

        // Get the actully file
        const pathParts = path.split('\\')
        const newFile = pathParts[pathParts.length - 1]
        
        // Create/send the email containing the backup
    })
}

module.exports = {
    fileCheck,
    fileUpdate,
    folderReader
}
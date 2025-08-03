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


module.exports = {
    fileCheck,
    fileUpdate
}
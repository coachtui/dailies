# Daily Construction Report Web Application

A comprehensive, fillable web application for creating daily construction reports. This application replaces traditional PDF forms with an interactive, user-friendly interface that includes auto-save functionality, digital signatures, and data export capabilities.

## Features

- **Fillable Form**: All fields are editable with proper validation
- **Digital Signature**: Canvas-based signature pad with mouse and touch support
- **Auto-Save**: Automatically saves your progress to browser storage every 3 seconds
- **Data Persistence**: Form data is preserved even if you close the browser
- **Export to JSON**: Download your report data in JSON format
- **Print Support**: Clean, professional print layout
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **No Server Required**: Runs completely in the browser

## Getting Started

### Installation

1. Download or clone all files to your computer
2. Ensure the following directory structure:
   ```
   daily/
   ├── index.html
   ├── package.json
   ├── vercel.json
   ├── .gitignore
   ├── css/
   │   └── styles.css
   ├── js/
   │   ├── app.js
   │   └── signature.js
   └── README.md
   ```

### Local Development

**Option 1: Direct Browser**
- Simply double-click on `index.html` or open it in your web browser
- No installation or server setup required

**Option 2: Local Server** (Recommended for testing)
```bash
npm run dev
```
Then open http://localhost:3000 in your browser

### Deployment

#### Deploy to Vercel

1. **Via Vercel CLI** (Recommended)
   ```bash
   npm install -g vercel
   vercel login
   vercel
   ```

2. **Via Vercel Dashboard**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your Git repository
   - Vercel will auto-detect the static site
   - Click "Deploy"

#### Deploy to Railway

1. **Via Railway CLI**
   ```bash
   npm install -g @railway/cli
   railway login
   railway init
   railway up
   ```

2. **Via Railway Dashboard**
   - Go to [railway.app](https://railway.app)
   - Click "New Project" > "Deploy from GitHub repo"
   - Select your repository
   - Railway will automatically detect the Node.js app
   - Click "Deploy"

3. **Environment Variables** (if needed)
   - No environment variables required for this static app
   - All data is stored locally in the browser

### Usage

1. **Open the Application**
   - Simply double-click on `index.html` or open it in your web browser
   - No installation or server setup required

2. **Fill Out the Form**
   - Enter all required information in the form fields
   - Required fields are marked and will show validation colors

3. **Add Equipment**
   - Click "Add Equipment Row" to add more equipment entries
   - Click "Remove" to delete unwanted rows

4. **Sign the Report**
   - Use your mouse or finger (on touch devices) to draw your signature
   - Click "Clear Signature" to start over if needed

5. **Save Your Work**
   - The form auto-saves every 3 seconds
   - Click "Save Draft" to manually save
   - Data is stored in your browser's local storage

6. **Export or Print**
   - Click "Export JSON" to download your report as a JSON file
   - Click "Print Report" to print or save as PDF
   - Click "Clear Form" to start a new report (requires confirmation)

## Form Sections

### Report Information
- **Date**: Report date (auto-populated with today's date)
- **Report No.**: Unique report number
- **Location**: Extended field for project location

### Contractor Information
- Company name
- Contractor reference number
- City file number
- Proposal number

### General Information
- Working day (Yes/No)
- Impact description
- Weather conditions
- Temperature (low and high in °F)
- Comments

### Equipment Used
- Dynamic table for tracking equipment
- Fields: Name/Type, Make, Model, Hours Worked, Work Performed
- Add or remove rows as needed

### Work Details
- **Coordination With Outside Agencies**: Large text area for notes
- **Work Activity**: Detailed description of daily activities
- **Additional Remarks**: Any other relevant information

### Preparer Information
- Preparer name
- Title
- Digital signature
- Date (auto-populated)

## Browser Compatibility

This application works in all modern browsers:
- Google Chrome (recommended)
- Mozilla Firefox
- Microsoft Edge
- Safari
- Mobile browsers (iOS Safari, Chrome Mobile)

## Data Storage

- All form data is stored locally in your browser using `localStorage`
- Data persists across browser sessions
- Data is specific to the browser and device you're using
- No data is sent to any server
- Clearing browser data will remove saved forms

## Keyboard Shortcuts

- **Tab**: Navigate between fields
- **Ctrl/Cmd + P**: Print report
- **Enter**: Submit (when in input fields)

## Tips

1. **Regular Backups**: Export your report to JSON periodically as a backup
2. **Browser Choice**: Use the same browser to access previously saved data
3. **Print to PDF**: Use your browser's print function to save as PDF
4. **Mobile Use**: The app works great on tablets for on-site reporting
5. **Signature Quality**: Draw slowly for better signature quality

## Troubleshooting

### Form Data Not Saving
- Check if browser cookies/localStorage are enabled
- Ensure you're not in private/incognito mode
- Try a different browser

### Signature Not Working
- Make sure JavaScript is enabled
- Try refreshing the page
- On mobile, ensure you're touching directly on the canvas

### Print Layout Issues
- Use landscape orientation for best results
- Adjust print scale if content is cut off
- Try "Print to PDF" option

## Privacy & Security

- All data is stored locally on your device
- No information is transmitted over the internet
- No user tracking or analytics
- Safe to use for sensitive project information

## Technical Details

- **Technologies**: HTML5, CSS3, Vanilla JavaScript
- **Storage**: Browser localStorage API
- **Signature**: HTML5 Canvas API
- **No Dependencies**: No external libraries required

## Customization

To customize the application:

1. **Styling**: Edit `css/styles.css` to change colors, fonts, etc.
2. **Form Fields**: Modify `index.html` to add/remove fields
3. **Behavior**: Update `js/app.js` to change functionality

## Support

For issues or questions:
1. Check this README for common solutions
2. Verify all files are in the correct directory structure
3. Try opening in a different browser
4. Clear browser cache and reload

## Version

Version 1.0.0 - Initial Release

## License

This application is provided as-is for use in construction reporting and documentation.

---

**Note**: This application replaces the traditional PDF template with improved functionality including:
- Removed: Duration of Inspection field
- Removed: Total Working Days to Date section
- Removed: Public Communications section
- Removed: Contractors/Subcontractors section
- Removed: Disclaimer footer
- Added: Digital signature capability
- Added: Auto-save and data persistence
- Added: JSON export functionality

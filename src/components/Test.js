//  <div className="app-container p-3">
//       <div className="grid">
//         {/* Header */}
//         <div className="col-12">
//           <h1 className="text-4xl font-bold text-blue-600 mb-4">
//             PrimeReact Demo App
//           </h1>
//         </div>

//         {/* Form Card */}
//         <div className="col-12 md:col-6">
//           <Card title="User Information" className="shadow-2">
//             <div className="p-fluid grid">
//               <div className="field col-12">
//                 <label htmlFor="name" className="block font-medium mb-2">
//                   Name
//                 </label>
//                 <InputText
//                   id="name"
//                   value={name}
//                   onChange={(e) => setName(e.target.value)}
//                   placeholder="Enter your name"
//                   className="w-full"
//                 />
//               </div>

//               <div className="field col-12">
//                 <label htmlFor="city" className="block font-medium mb-2">
//                   City
//                 </label>
//                 <Dropdown
//                   id="city"
//                   value={selectedCity}
//                   onChange={(e) => setSelectedCity(e.value)}
//                   options={cities}
//                   optionLabel="name"
//                   placeholder="Select a City"
//                   className="w-full"
//                 />
//               </div>

//               <div className="field col-12">
//                 <Button 
//                   label="Submit" 
//                   icon="pi pi-check" 
//                   className="w-full"
//                   disabled={!name || !selectedCity}
//                 />
//               </div>
//             </div>
//           </Card>
//         </div>

//         {/* Actions Card */}
//         <div className="col-12 md:col-6">
//           <Card title="Quick Actions" className="shadow-2">
//             <div className="flex flex-column gap-3">
//               <Button 
//                 label="Primary Button" 
//                 icon="pi pi-star" 
//                 className="p-button-primary"
//               />
//               <Button 
//                 label="Success Button" 
//                 icon="pi pi-check" 
//                 className="p-button-success"
//               />
//               <Button 
//                 label="Warning Button" 
//                 icon="pi pi-exclamation-triangle" 
//                 className="p-button-warning"
//               />
//               <Button 
//                 label="Danger Button" 
//                 icon="pi pi-times" 
//                 className="p-button-danger"
//               />
//             </div>
//           </Card>
//         </div>

//         {/* Data Table */}
//         <div className="col-12">
//           <Card className="shadow-2">
//             <DataTable 
//               value={products} 
//               header={header}
//               paginator 
//               rows={5}
//               rowsPerPageOptions={[5, 10, 25]}
//               tableStyle={{ minWidth: '50rem' }}
//             >
//               <Column field="id" header="ID" sortable></Column>
//               <Column field="name" header="Name" sortable></Column>
//               <Column field="category" header="Category" sortable></Column>
//               <Column field="price" header="Price" sortable>
//                 {(rowData) => `$${rowData.price}`}
//               </Column>
//               <Column 
//                 header="Actions" 
//                 body={() => (
//                   <Button 
//                     icon="pi pi-cog" 
//                     className="p-button-rounded p-button-text"
//                   />
//                 )}
//               ></Column>
//             </DataTable>
//           </Card>
//         </div>
//       </div>
//     </div>